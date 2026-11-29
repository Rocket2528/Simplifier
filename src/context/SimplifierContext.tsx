import React, { createContext, useContext, useState, useRef } from 'react';
import {
  SimplificationResult,
  SessionItem,
  AppTab,
  SimplifierErrorCode,
} from '../types/simplification';
import { MAX_CHAR_LIMIT } from '../lib/constants';
import { EdgeFunctionService } from '../lib/edgeFunctionService';

const STORAGE_DRAFT_KEY = 'simplifier_active_draft';
const STORAGE_SESSIONS_KEY = 'simplifier_browser_sessions';

export interface SimplifierContextType {
  // Input & Draft state
  text: string;
  setText: (text: string) => void;
  clearDraft: () => void;
  clearError: () => void;
  trimTextToLimit: () => void;

  // Navigation & Tabs
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;

  // Active Execution State
  requestId: string | null;
  isLoading: boolean;
  result: SimplificationResult | null;
  errorCode: SimplifierErrorCode | null;
  errorMessage: string | null;

  // Actions
  startSimplification: (overrideText?: string) => Promise<boolean>;
  retryCurrent: () => Promise<boolean>;
  resetToNewSimplification: () => void;

  // Session History (In-memory & sessionStorage only)
  sessions: SessionItem[];
  loadSession: (session: SessionItem) => void;
  clearAllSessions: () => void;
}

const SimplifierContext = createContext<SimplifierContextType | undefined>(undefined);

export const SimplifierProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Restore draft from sessionStorage if available
  const [text, setTextState] = useState<string>(() => {
    try {
      return sessionStorage.getItem(STORAGE_DRAFT_KEY) || '';
    } catch {
      return '';
    }
  });

  const [activeTab, setActiveTab] = useState<AppTab>('simplify');
  const [requestId, setRequestId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SimplificationResult | null>(null);
  const [errorCode, setErrorCode] = useState<SimplifierErrorCode | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  // In-session temporary history
  const [sessions, setSessions] = useState<SessionItem[]>(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_SESSIONS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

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
    setResult(sessionItem.result);
    setErrorCode(null);
    setErrorMessage(null);
    setActiveTab('simplify');
  };

  const clearAllSessions = () => {
    setSessions([]);
    try {
      sessionStorage.removeItem(STORAGE_SESSIONS_KEY);
    } catch {
      // ignore
    }
  };

  const startSimplification = async (overrideText?: string): Promise<boolean> => {
    const textToProcess = (overrideText ?? text).trim();
    if (!textToProcess || isLoading) return false;

    // Prevent duplicate active submissions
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
        abortController.signal
      );

      if (!res.success || !res.data) {
        setErrorCode(res.errorCode || 'AI_SERVICE_ERROR');
        setErrorMessage(res.errorMessage || 'Failed to simplify passage.');
        return false;
      }

      setResult(res.data);

      // Save to ephemeral session storage
      const newSessionItem: SessionItem = {
        id: crypto.randomUUID(),
        requestId: newReqId,
        timestamp: Date.now(),
        originalText: textToProcess,
        result: res.data,
      };

      setSessions((prev) => {
        const updated = [newSessionItem, ...prev.slice(0, 9)];
        try {
          sessionStorage.setItem(STORAGE_SESSIONS_KEY, JSON.stringify(updated));
        } catch {
          // ignore
        }
        return updated;
      });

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
        clearDraft,
        clearError,
        trimTextToLimit,
        activeTab,
        setActiveTab,
        requestId,
        isLoading,
        result,
        errorCode,
        errorMessage,
        startSimplification,
        retryCurrent,
        resetToNewSimplification,
        sessions,
        loadSession,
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
