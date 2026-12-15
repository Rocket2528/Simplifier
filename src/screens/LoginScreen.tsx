import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/auth/AuthLayout';
import { BrandPanel, SimplifierLayersIcon } from '../components/auth/BrandPanel';
import { SocialButtons } from '../components/auth/SocialButtons';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { isValidEmail, normalizeEmail } from '../lib/validation';
import { CheckCircle2 } from 'lucide-react';

interface LoginLocationState {
  email?: string;
  fromEmailCheck?: boolean;
  from?: { pathname?: string };
}

export const LoginScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signInWithPassword, resetPasswordForEmail, authError, clearAuthError } = useAuth();
  const { showToast } = useToast();

  const routeState = (location.state as LoginLocationState | null) || null;
  const [email, setEmail] = useState(routeState?.email || '');
  const [fromEmailCheck, setFromEmailCheck] = useState(Boolean(routeState?.fromEmailCheck));
  const [password, setPassword] = useState('');
  const [rememberDevice, setRememberDevice] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [suggestSignup, setSuggestSignup] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    if (routeState?.email) {
      setEmail(routeState.email);
      setFromEmailCheck(Boolean(routeState.fromEmailCheck));
    }
    clearAuthError();
    setLocalError(null);
    setSuggestSignup(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeState?.email, routeState?.fromEmailCheck]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setLocalError(null);
    setSuggestSignup(false);
    setResetSent(false);
    clearAuthError();

    const normalized = normalizeEmail(email);
    if (!isValidEmail(normalized)) {
      setLocalError('Enter a valid email address.');
      return;
    }

    if (!password) {
      setLocalError('Please enter your password.');
      return;
    }

    setIsSubmitting(true);
    const { error, accountNotFound } = await signInWithPassword(normalized, password);
    setIsSubmitting(false);

    if (error) {
      setLocalError(error.message);
      if (accountNotFound) {
        setSuggestSignup(true);
      }
      return;
    }

    showToast('Signed in successfully.', 'success');
    const redirectTarget = routeState?.from?.pathname || '/workspace';
    navigate(redirectTarget, { replace: true });
  };

  const handleForgotPassword = async () => {
    setResetSent(false);
    const normalized = normalizeEmail(email);
    if (!isValidEmail(normalized)) {
      setLocalError('Enter a valid email address above to receive a reset link.');
      return;
    }
    setLocalError(null);
    const { error } = await resetPasswordForEmail(normalized);
    if (error) {
      setLocalError(error.message);
      showToast(error.message, 'error');
    } else {
      setResetSent(true);
      showToast('Password reset link sent.', 'success');
    }
  };

  const normalizedForLink = normalizeEmail(email);

  return (
    <AuthLayout brandPanel={<BrandPanel />}>
      <div className="space-y-5">
        {/* Form Brand Logo */}
        <div className="inline-flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-[var(--brand-ink)] text-[var(--brand-yellow)] flex items-center justify-center flex-shrink-0">
            <SimplifierLayersIcon className="w-4 h-4" />
          </span>
          <span className="text-sm font-semibold tracking-tight text-[var(--text)]">
            Simplifier
          </span>
        </div>

        <div className="space-y-1.5">
          <h2 className="auth-form-heading">Log in</h2>
          <p className="text-sm text-[var(--muted)]">
            Sign in with your existing account to continue.
          </p>
        </div>

        {fromEmailCheck && email && (
          <div
            role="status"
            className="p-3 rounded-lg bg-brand-pale border border-app-border text-xs text-ink-heading flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2 min-w-0">
              <CheckCircle2 size={15} className="text-ink-heading flex-shrink-0" />
              <span className="truncate">
                Account found for <strong>{email}</strong>
              </span>
            </div>
            <Link
              to="/auth"
              state={{ email: normalizedForLink }}
              className="font-semibold text-ink-heading underline whitespace-nowrap"
            >
              Change
            </Link>
          </div>
        )}

        {(localError || authError) && (
          <div
            role="alert"
            aria-live="polite"
            className="p-3 rounded-lg border border-status-error text-xs font-medium text-status-error space-y-1.5"
          >
            <p>{localError || authError}</p>
            {suggestSignup && (
              <p>
                <Link
                  to="/signup"
                  state={normalizedForLink ? { email: normalizedForLink } : undefined}
                  className="font-semibold underline text-ink-heading"
                >
                  Create an account with {normalizedForLink || 'this email'} →
                </Link>
              </p>
            )}
          </div>
        )}

        {resetSent && (
          <div
            role="status"
            className="p-3 rounded-lg bg-brand-pale border border-app-border text-xs text-ink-heading"
          >
            Password reset link sent to {email}. Check your inbox.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label="Email address"
            placeholder="name@example.com"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setFromEmailCheck(false);
              if (localError) setLocalError(null);
            }}
            autoComplete="email"
            disabled={isSubmitting}
            required
          />

          <Input
            label="Password"
            placeholder="••••••••"
            type="password"
            showPasswordToggle
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (localError) setLocalError(null);
            }}
            autoComplete="current-password"
            autoFocus={fromEmailCheck}
            disabled={isSubmitting}
            required
          />

          <div className="flex items-center justify-between text-xs pt-0.5">
            <label className="flex items-center gap-2 cursor-pointer select-none text-ink-muted">
              <input
                type="checkbox"
                checked={rememberDevice}
                onChange={(e) => setRememberDevice(e.target.checked)}
                className="w-4 h-4 rounded border-app-border accent-[var(--brand-ink)] cursor-pointer"
              />
              <span>Remember device</span>
            </label>

            <button
              type="button"
              onClick={handleForgotPassword}
              className="font-medium text-ink-heading underline"
            >
              Forgot password?
            </button>
          </div>

          <Button type="submit" fullWidth size="lg" isLoading={isSubmitting}>
            {isSubmitting ? 'Signing In...' : 'Log in'}
          </Button>
        </form>

        <SocialButtons onError={(msg) => setLocalError(msg)} showTerms={false} />

        {/* Visible Create Account CTA */}
        <div className="space-y-2.5 pt-2 border-t border-app-border">
          <p className="text-center text-xs text-ink-muted">
            New to Simplifier?
          </p>
          <Button
            type="button"
            variant="outline"
            fullWidth
            size="md"
            onClick={() =>
              navigate('/signup', {
                state: normalizedForLink ? { email: normalizedForLink } : undefined,
              })
            }
          >
            Create account
          </Button>
        </div>

        <p className="text-center text-xs text-ink-muted">
          <Link
            to="/auth"
            state={normalizedForLink ? { email: normalizedForLink } : undefined}
            className="underline text-ink-heading"
          >
            Use a different email
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
};
