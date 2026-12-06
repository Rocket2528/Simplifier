import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  supabase,
  isLiveSupabaseConfigured,
  MockAuthService,
  MockUser,
  MockSession,
} from '../lib/supabase';
import { User, Session } from '@supabase/supabase-js';

export interface AuthContextType {
  user: User | MockUser | null;
  session: Session | MockSession | null;
  isAnonymous: boolean;
  isLoading: boolean;
  authError: string | null;
  signInWithPassword: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: Error | null; needsConfirmation?: boolean }>;
  signInWithGoogle: () => Promise<{ error: Error | null }>;
  resetPasswordForEmail: (email: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  ensureAnonymousSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | MockUser | null>(null);
  const [session, setSession] = useState<Session | MockSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // Initialize Auth state
  useEffect(() => {
    let mounted = true;
    let subscription: { unsubscribe: () => void } | null = null;

    async function initAuth() {
      setIsLoading(true);

      if (isLiveSupabaseConfigured && supabase) {
        try {
          const { data: { session: existingSession } } = await supabase.auth.getSession();
          if (existingSession) {
            if (mounted) {
              setSession(existingSession);
              setUser(existingSession.user);
            }
          } else {
            // Sign in anonymously for seamless guest access
            const { data: anonData, error } = await supabase.auth.signInAnonymously();
            if (!error && anonData.session && mounted) {
              setSession(anonData.session);
              setUser(anonData.user);
            }
          }

          // Subscribe to live auth state changes
          const { data: authListener } = supabase.auth.onAuthStateChange((_event, currentSession) => {
            if (mounted) {
              setSession(currentSession);
              setUser(currentSession?.user ?? null);
            }
          });
          subscription = authListener.subscription;
        } catch (err: unknown) {
          console.warn('Live auth initialization error, falling back to mock:', err);
          if (mounted) {
            const { user: mockUser, session: mockSession } = MockAuthService.getOrCreateAnonymousUser();
            setUser(mockUser);
            setSession(mockSession);
          }
        }
      } else {
        // Fallback mock guest session
        const { user: mockUser, session: mockSession } = MockAuthService.getOrCreateAnonymousUser();
        setUser(mockUser);
        setSession(mockSession);
      }

      if (mounted) {
        setIsLoading(false);
      }
    }

    initAuth();

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  const ensureAnonymousSession = async () => {
    if (user) return;
    if (isLiveSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInAnonymously();
      if (!error && data.session) {
        setSession(data.session);
        setUser(data.user);
      }
    } else {
      const { user: mockUser, session: mockSession } = MockAuthService.getOrCreateAnonymousUser();
      setUser(mockUser);
      setSession(mockSession);
    }
  };

  const signInWithPassword = async (email: string, password: string): Promise<{ error: Error | null }> => {
    setAuthError(null);
    if (isLiveSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setAuthError(error.message);
        return { error };
      }
      setSession(data.session);
      setUser(data.user);
      return { error: null };
    } else {
      // Mock sign in
      const { user: mockUser, session: mockSession } = MockAuthService.signInWithPassword(email);
      setUser(mockUser);
      setSession(mockSession);
      return { error: null };
    }
  };

  const signUp = async (
    email: string,
    password: string,
    fullName: string
  ): Promise<{ error: Error | null; needsConfirmation?: boolean }> => {
    setAuthError(null);
    if (isLiveSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (error) {
        setAuthError(error.message);
        return { error };
      }

      if (data.session) {
        setSession(data.session);
        setUser(data.user);
        return { error: null, needsConfirmation: false };
      } else {
        return { error: null, needsConfirmation: true };
      }
    } else {
      // Mock sign up
      const { user: mockUser, session: mockSession } = MockAuthService.signUp(email, fullName);
      setUser(mockUser);
      setSession(mockSession);
      return { error: null, needsConfirmation: false };
    }
  };

  const signInWithGoogle = async (): Promise<{ error: Error | null }> => {
    if (isLiveSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: new URL(import.meta.env.BASE_URL, window.location.origin).toString(),
        },
      });
      return { error: error ?? null };
    } else {
      const { user: mockUser, session: mockSession } = MockAuthService.signInWithPassword('google.user@example.com');
      setUser(mockUser);
      setSession(mockSession);
      return { error: null };
    }
  };

  const resetPasswordForEmail = async (email: string): Promise<{ error: Error | null }> => {
    if (isLiveSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: new URL(
          'reset-password',
          new URL(import.meta.env.BASE_URL, window.location.origin)
        ).toString(),
      });
      return { error: error ?? null };
    } else {
      // Mock success
      return { error: null };
    }
  };

  const signOut = async (): Promise<void> => {
    if (isLiveSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    } else {
      MockAuthService.signOut();
    }
    // Re-assign a clean anonymous guest session
    await ensureAnonymousSession();
  };

  const isAnonymous = Boolean(
    // Live Supabase user object check
    (user as User)?.is_anonymous ||
    // Mock user check
    (user as MockUser)?.is_anonymous ||
    // Check if ID starts with anon-
    user?.id?.startsWith('anon-')
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isAnonymous,
        isLoading,
        authError,
        signInWithPassword,
        signUp,
        signInWithGoogle,
        resetPasswordForEmail,
        signOut,
        ensureAnonymousSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
