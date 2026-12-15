import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { isLiveSupabaseConfigured } from '../../lib/supabase';

export interface SocialButtonsProps {
  onError?: (message: string) => void;
  showTerms?: boolean;
}

export const SocialButtons: React.FC<SocialButtonsProps> = ({
  onError,
  showTerms = true,
}) => {
  const navigate = useNavigate();
  const { signInWithGoogle, signInWithApple } = useAuth();
  const [loadingProvider, setLoadingProvider] = useState<'google' | 'apple' | null>(null);

  const handleOAuth = async (provider: 'google' | 'apple') => {
    if (loadingProvider) return;
    setLoadingProvider(provider);
    const { error } =
      provider === 'google' ? await signInWithGoogle() : await signInWithApple();
    setLoadingProvider(null);

    if (error) {
      onError?.(error.message);
    } else if (!isLiveSupabaseConfigured) {
      navigate('/workspace');
    }
  };

  return (
    <div className="space-y-4">
      {/* OR Divider */}
      <div className="flex items-center gap-3 my-1">
        <div className="h-px flex-1 bg-[var(--line)]" />
        <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--muted)]">
          OR
        </span>
        <div className="h-px flex-1 bg-[var(--line)]" />
      </div>

      {/* Google & Apple side by side */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => handleOAuth('google')}
          disabled={loadingProvider !== null}
          className="auth-btn h-11 px-4 bg-[var(--card)] border-[1.5px] border-[var(--line)] text-[var(--text)] text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        >
          <span>{loadingProvider === 'google' ? 'Connecting...' : 'Google'}</span>
        </button>

        <button
          type="button"
          onClick={() => handleOAuth('apple')}
          disabled={loadingProvider !== null}
          className="auth-btn h-11 px-4 bg-[var(--card)] border-[1.5px] border-[var(--line)] text-[var(--text)] text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        >
          <span>{loadingProvider === 'apple' ? 'Connecting...' : 'Apple'}</span>
        </button>
      </div>

      {showTerms && (
        <p className="text-center text-xs text-[var(--muted)] leading-relaxed">
          By continuing you agree to the{' '}
          <Link to="/privacy" className="underline text-[var(--text)]">
            Terms
          </Link>{' '}
          and{' '}
          <Link to="/privacy" className="underline text-[var(--text)]">
            Privacy Policy
          </Link>
          .
        </p>
      )}
    </div>
  );
};
