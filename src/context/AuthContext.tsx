import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  supabase,
  isLiveSupabaseConfigured,
  MockAuthService,
  MockUser,
  MockSession,
  extractEdgeFunctionError,
} from '../lib/supabase';
import { User, Session } from '@supabase/supabase-js';
import { isValidEmail, normalizeEmail } from '../lib/validation';

export interface AuthContextType {
  user: User | MockUser | null;
  session: Session | MockSession | null;
  isAnonymous: boolean;
  isLoading: boolean;
  authError: string | null;
  checkEmailExists: (email: string) => Promise<{ exists: boolean | null; error: Error | null }>;
  signInWithPassword: (
    email: string,
    password: string
  ) => Promise<{ error: Error | null; accountNotFound?: boolean }>;
  signUp: (
    email: string,
    password: string,
    fullName: string
  ) => Promise<{ error: Error | null; needsConfirmation?: boolean; alreadyExists?: boolean }>;
  signInWithGoogle: () => Promise<{ error: Error | null }>;
  signInWithApple: () => Promise<{ error: Error | null }>;
  resetPasswordForEmail: (email: string) => Promise<{ error: Error | null }>;
  updatePassword: (newPassword: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  ensureAnonymousSession: () => Promise<void>;
  clearAuthError: () => void;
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

  const clearAuthError = () => setAuthError(null);

  const checkEmailExists = async (
    email: string
  ): Promise<{ exists: boolean | null; error: Error | null }> => {
    setAuthError(null);
    const normalized = normalizeEmail(email);

    if (!isValidEmail(normalized)) {
      const err = new Error('Please enter a valid email address.');
      return { exists: null, error: err };
    }

    if (isLiveSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.functions.invoke('check-email', {
          body: { email: normalized },
        });

        if (error) {
          const parsed = await extractEdgeFunctionError(error, data);
          return {
            exists: null,
            error: new Error(
              parsed.message || 'Unable to verify email right now. Please try again.'
            ),
          };
        }

        if (typeof data?.exists !== 'boolean') {
          return {
            exists: null,
            error: new Error('Unexpected response from email verification service.'),
          };
        }

        return { exists: data.exists, error: null };
      } catch (err: unknown) {
        return {
          exists: null,
          error: new Error(
            err instanceof Error
              ? err.message
              : 'Network error while verifying email. Please try again.'
          ),
        };
      }
    }

    if (import.meta.env.PROD) {
      return {
        exists: null,
        error: new Error(
          'Authentication service is not configured for production. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
        ),
      };
    }

    // Zero-config mock/sandbox directory check (local development only)
    return { exists: MockAuthService.checkEmailExists(normalized), error: null };
  };

  const signInWithPassword = async (
    email: string,
    password: string
  ): Promise<{ error: Error | null; accountNotFound?: boolean }> => {
    setAuthError(null);
    const normalized = normalizeEmail(email);

    if (!isValidEmail(normalized)) {
      const err = new Error('Please enter a valid email address.');
      setAuthError(err.message);
      return { error: err };
    }

    if (isLiveSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: normalized,
          password,
        });
        if (error) {
          setAuthError(error.message);
          return { error };
        }
        setSession(data.session);
        setUser(data.user);
        return { error: null };
      } catch (err: unknown) {
        const netErr = new Error(
          err instanceof Error
            ? err.message
            : 'Network error during sign in. Please try again.'
        );
        setAuthError(netErr.message);
        return { error: netErr };
      }
    } else {
      const res = MockAuthService.signInWithPassword(normalized, password);
      if (res.error || !res.user || !res.session) {
        const err = res.error ?? new Error('Unable to sign in.');
        setAuthError(err.message);
        return { error: err, accountNotFound: res.accountNotFound };
      }
      setUser(res.user);
      setSession(res.session);
      return { error: null };
    }
  };

  const signUp = async (
    email: string,
    password: string,
    fullName: string
  ): Promise<{ error: Error | null; needsConfirmation?: boolean; alreadyExists?: boolean }> => {
    setAuthError(null);
    const normalized = normalizeEmail(email);

    if (!isValidEmail(normalized)) {
      const err = new Error('Please enter a valid email address.');
      setAuthError(err.message);
      return { error: err };
    }

    if (isLiveSupabaseConfigured && supabase) {
      // Server-side existence check prevents silent duplicate signups when confirmation is enabled
      const { exists, error: checkError } = await checkEmailExists(normalized);
      if (checkError) {
        setAuthError(checkError.message);
        return { error: checkError };
      }
      if (exists) {
        const dupErr = new Error('This account already exists. Please log in.');
        setAuthError(dupErr.message);
        return { error: dupErr, alreadyExists: true };
      }

      try {
        const { data, error } = await supabase.auth.signUp({
          email: normalized,
          password,
          options: {
            data: {
              full_name: fullName.trim(),
            },
          },
        });

        if (error) {
          const msgLower = error.message.toLowerCase();
          const code = (error as { code?: string }).code;
          if (
            code === 'user_already_exists' ||
            msgLower.includes('already registered') ||
            msgLower.includes('already exists')
          ) {
            const dupErr = new Error('This account already exists. Please log in.');
            setAuthError(dupErr.message);
            return { error: dupErr, alreadyExists: true };
          }
          setAuthError(error.message);
          return { error };
        }

        // Supabase returns an empty identities array if email enumeration protection hides an existing user
        if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          const dupErr = new Error('This account already exists. Please log in.');
          setAuthError(dupErr.message);
          return { error: dupErr, alreadyExists: true };
        }

        if (data.session) {
          setSession(data.session);
          setUser(data.user);
          return { error: null, needsConfirmation: false };
        } else {
          return { error: null, needsConfirmation: true };
        }
      } catch (err: unknown) {
        const netErr = new Error(
          err instanceof Error
            ? err.message
            : 'Network error during registration. Please try again.'
        );
        setAuthError(netErr.message);
        return { error: netErr };
      }
    } else {
      const res = MockAuthService.signUp(normalized, password, fullName);
      if (res.error || !res.user || !res.session) {
        const err = res.error ?? new Error('Unable to create account.');
        setAuthError(err.message);
        return { error: err, alreadyExists: res.alreadyExists };
      }
      setUser(res.user);
      setSession(res.session);
      return { error: null, needsConfirmation: false };
    }
  };

  const signInWithGoogle = async (): Promise<{ error: Error | null }> => {
    setAuthError(null);
    if (isLiveSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: new URL(import.meta.env.BASE_URL, window.location.origin).toString(),
        },
      });
      if (error) setAuthError(error.message);
      return { error: error ?? null };
    } else if (import.meta.env.PROD) {
      const err = new Error('Authentication service is not configured for production.');
      setAuthError(err.message);
      return { error: err };
    } else {
      const { user: mockUser, session: mockSession } = MockAuthService.signInWithOAuthMock(
        'google.user@example.com',
        'Google User'
      );
      setUser(mockUser);
      setSession(mockSession);
      return { error: null };
    }
  };

  const signInWithApple = async (): Promise<{ error: Error | null }> => {
    setAuthError(null);
    if (isLiveSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'apple',
        options: {
          redirectTo: new URL(import.meta.env.BASE_URL, window.location.origin).toString(),
        },
      });
      if (error) setAuthError(error.message);
      return { error: error ?? null };
    } else if (import.meta.env.PROD) {
      const err = new Error('Authentication service is not configured for production.');
      setAuthError(err.message);
      return { error: err };
    } else {
      const { user: mockUser, session: mockSession } = MockAuthService.signInWithOAuthMock(
        'apple.user@example.com',
        'Apple User'
      );
      setUser(mockUser);
      setSession(mockSession);
      return { error: null };
    }
  };

  const resetPasswordForEmail = async (email: string): Promise<{ error: Error | null }> => {
    if (isLiveSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: new URL(
          '#/reset-password',
          new URL(import.meta.env.BASE_URL, window.location.origin)
        ).toString(),
      });
      return { error: error ?? null };
    } else if (import.meta.env.PROD) {
      return {
        error: new Error('Authentication service is not configured for production.'),
      };
    } else {
      // Mock success (local development only)
      return { error: null };
    }
  };

  const updatePassword = async (newPassword: string): Promise<{ error: Error | null }> => {
    setAuthError(null);
    if (isLiveSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) setAuthError(error.message);
      return { error: error ?? null };
    } else if (import.meta.env.PROD) {
      return {
        error: new Error('Authentication service is not configured for production.'),
      };
    } else {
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
        checkEmailExists,
        signInWithPassword,
        signUp,
        signInWithGoogle,
        signInWithApple,
        resetPasswordForEmail,
        updatePassword,
        signOut,
        ensureAnonymousSession,
        clearAuthError,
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
