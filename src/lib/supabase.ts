import { createClient, SupabaseClient, User, Session } from '@supabase/supabase-js';
import { normalizeEmail } from './validation';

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
const MOCK_REGISTERED_USERS_KEY = 'simplifier_mock_registered_users';

interface MockRegisteredRecord {
  id: string;
  email: string;
  fullName: string;
  password: string;
  createdAt: string;
}

const inMemoryRegisteredUsers = new Map<string, MockRegisteredRecord>();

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

  private static getRegisteredUsers(): Record<string, MockRegisteredRecord> {
    try {
      const raw = localStorage.getItem(MOCK_REGISTERED_USERS_KEY);
      if (raw) {
        return JSON.parse(raw) as Record<string, MockRegisteredRecord>;
      }
    } catch {
      // fall through to in-memory map
    }
    const obj: Record<string, MockRegisteredRecord> = {};
    inMemoryRegisteredUsers.forEach((v, k) => {
      obj[k] = v;
    });
    return obj;
  }

  private static saveRegisteredUsers(users: Record<string, MockRegisteredRecord>) {
    inMemoryRegisteredUsers.clear();
    Object.entries(users).forEach(([k, v]) => inMemoryRegisteredUsers.set(k, v));
    try {
      localStorage.setItem(MOCK_REGISTERED_USERS_KEY, JSON.stringify(users));
    } catch {
      // ignore storage quota / private mode errors
    }
  }

  private static buildAuthSession(record: MockRegisteredRecord): { user: MockUser; session: MockSession } {
    const user: MockUser = {
      id: record.id,
      email: record.email,
      is_anonymous: false,
      user_metadata: { full_name: record.fullName },
      created_at: record.createdAt,
    };
    this.setStoredUser(user);
    const session: MockSession = {
      access_token: 'mock-jwt-token-' + user.id,
      user,
      expires_at: Date.now() + 3600 * 1000,
    };
    return { user, session };
  }

  static checkEmailExists(email: string): boolean {
    const normalized = normalizeEmail(email);
    const users = this.getRegisteredUsers();
    return Boolean(users[normalized]);
  }

  static signInWithPassword(
    email: string,
    password: string
  ): { user?: MockUser; session?: MockSession; error: Error | null; accountNotFound?: boolean } {
    const normalized = normalizeEmail(email);
    const users = this.getRegisteredUsers();
    const existing = users[normalized];

    if (!existing) {
      return {
        error: new Error('No account found with this email. Please create an account.'),
        accountNotFound: true,
      };
    }

    if (existing.password !== password) {
      return {
        error: new Error('Invalid email or password.'),
      };
    }

    const { user, session } = this.buildAuthSession(existing);
    return { user, session, error: null };
  }

  static signUp(
    email: string,
    password: string,
    fullName: string
  ): { user?: MockUser; session?: MockSession; error: Error | null; alreadyExists?: boolean } {
    const normalized = normalizeEmail(email);
    const users = this.getRegisteredUsers();

    if (users[normalized]) {
      return {
        error: new Error('This account already exists. Please log in.'),
        alreadyExists: true,
      };
    }

    const record: MockRegisteredRecord = {
      id: 'user-' + crypto.randomUUID().slice(0, 8),
      email: normalized,
      fullName: fullName.trim() || normalized.split('@')[0],
      password,
      createdAt: new Date().toISOString(),
    };
    users[normalized] = record;
    this.saveRegisteredUsers(users);

    const { user, session } = this.buildAuthSession(record);
    return { user, session, error: null };
  }

  static signInWithOAuthMock(email: string, fullName: string): { user: MockUser; session: MockSession } {
    const normalized = normalizeEmail(email);
    const users = this.getRegisteredUsers();
    let record = users[normalized];
    if (!record) {
      record = {
        id: 'user-' + crypto.randomUUID().slice(0, 8),
        email: normalized,
        fullName,
        password: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };
      users[normalized] = record;
      this.saveRegisteredUsers(users);
    }
    return this.buildAuthSession(record);
  }

  static signOut() {
    this.setStoredUser(null);
  }
}

/**
 * Extracts structured error_code and message from Supabase Edge Function responses,
 * including FunctionsHttpError where the JSON payload is inside error.context.
 */
export async function extractEdgeFunctionError(
  error: unknown,
  data: unknown
): Promise<{ errorCode?: string; message: string }> {
  if (data && typeof data === 'object') {
    const d = data as { error_code?: string; message?: string };
    if (d.message || d.error_code) {
      return {
        errorCode: d.error_code,
        message: d.message || 'Edge function returned an error.',
      };
    }
  }

  if (error && typeof error === 'object' && 'context' in error) {
    const ctx = (error as { context?: unknown }).context;
    if (ctx instanceof Response) {
      try {
        const parsed = (await ctx.clone().json()) as {
          error_code?: string;
          message?: string;
        };
        if (parsed && (parsed.message || parsed.error_code)) {
          return {
            errorCode: parsed.error_code,
            message: parsed.message || 'Request failed.',
          };
        }
      } catch {
        // ignore non-JSON body
      }
    }
  }

  return {
    message: error instanceof Error ? error.message : 'Unable to reach service.',
  };
}
