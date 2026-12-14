import { supabase, isLiveSupabaseConfigured } from './supabase';
import { ReadingLevel, SessionItem, SimplificationResult } from '../types/simplification';

const LOCAL_HISTORY_PREFIX = 'simplifier_history_';

function getLocalKey(userId: string) {
  return `${LOCAL_HISTORY_PREFIX}${userId}`;
}

function readLocalHistory(userId: string): SessionItem[] {
  try {
    const raw = localStorage.getItem(getLocalKey(userId));
    return raw ? (JSON.parse(raw) as SessionItem[]) : [];
  } catch {
    return [];
  }
}

function writeLocalHistory(userId: string, items: SessionItem[]) {
  try {
    localStorage.setItem(getLocalKey(userId), JSON.stringify(items));
  } catch {
    // ignore quota / private mode errors
  }
}

/**
 * Persists and retrieves simplification history per authenticated user.
 * Uses Supabase `simplification_history` (with RLS) when live Supabase is active,
 * or per-user localStorage in zero-config dev mode.
 */
export class HistoryService {
  static async list(userId: string, isAnonymous: boolean): Promise<{ items: SessionItem[]; error: string | null }> {
    if (!userId) return { items: [], error: null };

    if (isLiveSupabaseConfigured && supabase && !isAnonymous) {
      try {
        const { data, error } = await supabase
          .from('simplification_history')
          .select('id, title, original_text, level, result, created_at')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(30);

        if (error) {
          return { items: readLocalHistory(userId), error: error.message };
        }

        const items: SessionItem[] = (data || []).map((row) => ({
          id: String(row.id),
          requestId: String(row.id),
          timestamp: new Date(row.created_at).getTime(),
          originalText: row.original_text,
          level: (row.level as ReadingLevel) || 'Simple',
          result: row.result as SimplificationResult,
        }));

        return { items, error: null };
      } catch (err: unknown) {
        return {
          items: readLocalHistory(userId),
          error: err instanceof Error ? err.message : 'Unable to load history.',
        };
      }
    }

    return { items: readLocalHistory(userId), error: null };
  }

  static async save(
    userId: string,
    isAnonymous: boolean,
    item: SessionItem
  ): Promise<{ savedItem: SessionItem; error: string | null }> {
    if (!userId) return { savedItem: item, error: null };

    if (isLiveSupabaseConfigured && supabase && !isAnonymous) {
      try {
        const { data, error } = await supabase
          .from('simplification_history')
          .insert({
            user_id: userId,
            title: item.result.title,
            original_text: item.originalText,
            level: item.level || 'Simple',
            result: item.result,
          })
          .select('id, created_at')
          .single();

        if (!error && data) {
          return {
            savedItem: {
              ...item,
              id: String(data.id),
              timestamp: new Date(data.created_at).getTime(),
            },
            error: null,
          };
        }

        return { savedItem: item, error: error?.message || null };
      } catch (err: unknown) {
        return {
          savedItem: item,
          error: err instanceof Error ? err.message : 'Failed to save history.',
        };
      }
    }

    const existing = readLocalHistory(userId);
    const updated = [item, ...existing.filter((x) => x.id !== item.id)].slice(0, 30);
    writeLocalHistory(userId, updated);
    return { savedItem: item, error: null };
  }

  static async remove(userId: string, isAnonymous: boolean, itemId: string): Promise<{ error: string | null }> {
    if (!userId) return { error: null };

    if (isLiveSupabaseConfigured && supabase && !isAnonymous) {
      try {
        const { error } = await supabase
          .from('simplification_history')
          .delete()
          .eq('id', itemId)
          .eq('user_id', userId);
        return { error: error ? error.message : null };
      } catch (err: unknown) {
        return { error: err instanceof Error ? err.message : 'Failed to delete item.' };
      }
    }

    const updated = readLocalHistory(userId).filter((x) => x.id !== itemId);
    writeLocalHistory(userId, updated);
    return { error: null };
  }

  static async clearAll(userId: string, isAnonymous: boolean): Promise<{ error: string | null }> {
    if (!userId) return { error: null };

    if (isLiveSupabaseConfigured && supabase && !isAnonymous) {
      try {
        const { error } = await supabase
          .from('simplification_history')
          .delete()
          .eq('user_id', userId);
        return { error: error ? error.message : null };
      } catch (err: unknown) {
        return { error: err instanceof Error ? err.message : 'Failed to clear history.' };
      }
    }

    writeLocalHistory(userId, []);
    return { error: null };
  }
}
