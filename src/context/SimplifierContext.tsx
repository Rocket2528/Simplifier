import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import {
  SimplificationResult,
  SessionItem,
  AppTab,
  SimplifierErrorCode,
  ReadingLevel,
} from '../types/simplification';
import { MAX_CHAR_LIMIT } from '../lib/constants';
import { EdgeFunctionService } from '../lib/edgeFunctionService';
import { HistoryService } from '../lib/historyService';
import { useAuth } from './AuthContext';

const STORAGE_DRAFT_KEY = 'simplifier_active_draft';

export interface SimplifierContextType {
  // Input & Draft state
  text: string;
  setText: (text: string) => void;
  level: ReadingLevel;
  setLevel: (level: ReadingLevel) => void;
  clearDraft: () => void;
  clearError: () => void;
  trimTextToLimit: () => void;

  // Navigation & Tabs
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;

  // Active Execution State
  requestId: string | null;
  isLoading: boolean;
  isHistoryLoading: boolean;
  result: SimplificationResult | null;
  errorCode: SimplifierErrorCode | null;
  errorMessage: string | null;

  // Actions
  startSimplification: (overrideText?: string, overrideLevel?: ReadingLevel) => Promise<boolean>;
  retryCurrent: () => Promise<boolean>;
  resetToNewSimplification: () => void;

  // Saved / Session History (Supabase RLS for signed-in users, local for dev)
  sessions: SessionItem[];
  loadSession: (session: SessionItem) => void;
  deleteSessionItem: (id: string) => Promise<void>;
  clearAllSessions: () => Promise<void>;
}

const SimplifierContext = createContext<SimplifierContextType | undefined>(undefined);

export const SimplifierProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAnonymous } = useAuth();

  // Restore draft from sessionStorage if available
  const [text, setTextState] = useState<string>(() => {
    try {
      return sessionStorage.getItem(STORAGE_DRAFT_KEY) || '';
    } catch {
      return '';
    }
  });

  const [level, setLevel] = useState<ReadingLevel>('Simple');
  const [activeTab, setActiveTab] = useState<AppTab>('simplify');
  const [requestId, setRequestId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [result, setResult] = useState<SimplificationResult | null>(null);
  const [errorCode, setErrorCode] = useState<SimplifierErrorCode | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sessions, setSessions] = useState<SessionItem[]>([]);

  const abortControllerRef = useRef<AbortController | null>(null);

  // Load user-scoped history whenever auth user changes
  useEffect(() => {
    let active = true;
    async function loadUserHistory() {
      if (!user?.id) {
        if (active) setSessions([]);
        return;
      }
      setIsHistoryLoading(true);
      const { items } = await HistoryService.list(user.id, isAnonymous);
      if (active) {
        setSessions(items);
        setIsHistoryLoading(false);
      }
    }
    loadUserHistory();
    return () => {
      active = false;
    };
  }, [user?.id, isAnonymous]);

  const setText = (newText: string) => {
    setTextState(newText);
    try {
      if (newText) {
        sessionStorage.setItem(STORAGE_DRAFT_KEY, newText);
      } else {
        sessionStorage.removeItem(STORAGE_DRAFT_KEY);
      }
    } catch {
      // ignore
    }
  };

  const clearDraft = () => {
    setText('');
    setResult(null);
    setErrorCode(null);
    setErrorMessage(null);
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  };

  const clearError = () => {
    setErrorCode(null);
    setErrorMessage(null);
  };

  const trimTextToLimit = () => {
    if (text.length <= MAX_CHAR_LIMIT) return;

    const targetSlice = text.slice(0, MAX_CHAR_LIMIT);
    const lastPunctuation = Math.max(
      targetSlice.lastIndexOf('. '),
      targetSlice.lastIndexOf('! '),
      targetSlice.lastIndexOf('? '),
      targetSlice.lastIndexOf('.\n'),
      targetSlice.lastIndexOf('!\n'),
      targetSlice.lastIndexOf('?\n')
    );

    if (lastPunctuation > 1500) {
      setText(targetSlice.slice(0, lastPunctuation + 1).trim());
    } else {
      const lastSpace = targetSlice.lastIndexOf(' ');
      if (lastSpace > 1500) {
        setText(targetSlice.slice(0, lastSpace).trim() + '...');
      } else {
        setText(targetSlice);
      }
    }
  };

  const resetToNewSimplification = () => {
    clearDraft();
    setRequestId(null);
  };

  const loadSession = (sessionItem: SessionItem) => {
    setText(sessionItem.originalText);
    if (sessionItem.level) {
      setLevel(sessionItem.level);
    }
    setResult(sessionItem.result);
    setErrorCode(null);
    setErrorMessage(null);
    setActiveTab('simplify');
  };

  const deleteSessionItem = async (id: string) => {
    setSessions((prev) => prev.filter((item) => item.id !== id));
    if (user?.id) {
      await HistoryService.remove(user.id, isAnonymous, id);
    }
  };

  const clearAllSessions = async () => {
    setSessions([]);
    if (user?.id) {
      await HistoryService.clearAll(user.id, isAnonymous);
    }
  };

  const startSimplification = async (
    overrideText?: string,
    overrideLevel?: ReadingLevel
  ): Promise<boolean> => {
    const textToProcess = (overrideText ?? text).trim();
    const effectiveLevel = overrideLevel ?? level;
    if (!textToProcess || isLoading) return false;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    const newReqId = crypto.randomUUID();
    setRequestId(newReqId);
    setIsLoading(true);
    setErrorCode(null);
    setErrorMessage(null);

    try {
      const res = await EdgeFunctionService.simplifyText(
        textToProcess,
        newReqId,
        abortController.signal,
        effectiveLevel
      );

      if (!res.success || !res.data) {
        setErrorCode(res.errorCode || 'AI_SERVICE_ERROR');
        setErrorMessage(res.errorMessage || 'Failed to simplify passage.');
        return false;
      }

      setResult(res.data);

      const newSessionItem: SessionItem = {
        id: crypto.randomUUID(),
        requestId: newReqId,
        timestamp: Date.now(),
        originalText: textToProcess,
        level: effectiveLevel,
        result: res.data,
      };

      const saved = user?.id
        ? await HistoryService.save(user.id, isAnonymous, newSessionItem)
        : { savedItem: newSessionItem };

      setSessions((prev) => [saved.savedItem, ...prev.filter((p) => p.id !== saved.savedItem.id)].slice(0, 30));

      return true;
    } catch (err: unknown) {
      if (abortController.signal.aborted) {
        return false;
      }
      setErrorCode('AI_SERVICE_ERROR');
      setErrorMessage(err instanceof Error ? err.message : 'Processing error');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const retryCurrent = async (): Promise<boolean> => {
    return startSimplification();
  };

  return (
    <SimplifierContext.Provider
      value={{
        text,
        setText,
        level,
        setLevel,
        clearDraft,
        clearError,
        trimTextToLimit,
        activeTab,
        setActiveTab,
        requestId,
        isLoading,
        isHistoryLoading,
        result,
        errorCode,
        errorMessage,
        startSimplification,
        retryCurrent,
        resetToNewSimplification,
        sessions,
        loadSession,
        deleteSessionItem,
        clearAllSessions,
      }}
    >
      {children}
    </SimplifierContext.Provider>
  );
};

export const useSimplifier = (): SimplifierContextType => {
  const context = useContext(SimplifierContext);
  if (!context) {
    throw new Error('useSimplifier must be used within a SimplifierProvider');
  }
  return context;
};
