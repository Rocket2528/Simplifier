import { createClient, SupabaseClient, User, Session } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isLiveSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  !supabaseUrl.includes('your-project') &&
  !supabaseAnonKey.includes('your-anon-key')
);

// Fallback mock storage keys
const MOCK_STORAGE_USER_KEY = 'simplifier_mock_auth_user';
const MOCK_STORAGE_SESSION_KEY = 'simplifier_mock_session';

export interface AuthState {
  user: User | MockUser | null;
  session: Session | MockSession | null;
  isAnonymous: boolean;
  isLoading: boolean;
}

export interface MockUser {
  id: string;
  email?: string;
  user_metadata: {
    full_name?: string;
  };
  is_anonymous: boolean;
  created_at: string;
}

export interface MockSession {
  access_token: string;
  user: MockUser;
  expires_at: number;
}

export let supabase: SupabaseClient | null = null;

if (isLiveSupabaseConfigured) {
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  } catch (err) {
    console.warn('Failed to initialize live Supabase client, falling back to mock mode:', err);
  }
}

// In-browser mock auth helper for zero-config testing when Supabase keys are not set
export class MockAuthService {
  private static getStoredUser(): MockUser | null {
    try {
      const data = sessionStorage.getItem(MOCK_STORAGE_USER_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  private static setStoredUser(user: MockUser | null) {
    try {
      if (user) {
        sessionStorage.setItem(MOCK_STORAGE_USER_KEY, JSON.stringify(user));
      } else {
        sessionStorage.removeItem(MOCK_STORAGE_USER_KEY);
        sessionStorage.removeItem(MOCK_STORAGE_SESSION_KEY);
      }
    } catch {
      // ignore
    }
  }

  static getOrCreateAnonymousUser(): { user: MockUser; session: MockSession } {
    let user = this.getStoredUser();
    if (!user) {
      user = {
        id: 'anon-' + crypto.randomUUID(),
        is_anonymous: true,
        user_metadata: { full_name: 'Guest User' },
        created_at: new Date().toISOString(),
      };
      this.setStoredUser(user);
    }

    const session: MockSession = {
      access_token: 'mock-jwt-token-' + user.id,
      user,
      expires_at: Date.now() + 3600 * 1000,
    };

    return { user, session };
  }

  static signInWithPassword(email: string): { user: MockUser; session: MockSession } {
    const user: MockUser = {
      id: 'user-' + crypto.randomUUID().slice(0, 8),
      email,
      is_anonymous: false,
      user_metadata: { full_name: email.split('@')[0] },
      created_at: new Date().toISOString(),
    };
    this.setStoredUser(user);
    const session: MockSession = {
      access_token: 'mock-jwt-token-' + user.id,
      user,
      expires_at: Date.now() + 3600 * 1000,
    };
    return { user, session };
  }

  static signUp(email: string, fullName: string): { user: MockUser; session: MockSession } {
    const user: MockUser = {
      id: 'user-' + crypto.randomUUID().slice(0, 8),
      email,
      is_anonymous: false,
      user_metadata: { full_name: fullName },
      created_at: new Date().toISOString(),
    };
    this.setStoredUser(user);
    const session: MockSession = {
      access_token: 'mock-jwt-token-' + user.id,
      user,
      expires_at: Date.now() + 3600 * 1000,
    };
    return { user, session };
  }

  static signOut() {
    this.setStoredUser(null);
  }
}
