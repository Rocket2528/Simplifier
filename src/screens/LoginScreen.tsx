import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { Header } from '../components/common/Header';
import { SocialAuthButtons } from '../components/auth/SocialAuthButtons';
import { useAuth } from '../context/AuthContext';
import { isValidEmail, normalizeEmail } from '../lib/validation';
import { CheckCircle2 } from 'lucide-react';

interface LoginLocationState {
  email?: string;
  fromEmailCheck?: boolean;
}

export const LoginScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signInWithPassword, resetPasswordForEmail, authError, clearAuthError } = useAuth();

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
    setLocalError(null);
    setSuggestSignup(false);
    setResetSent(false);
    clearAuthError();

    const normalized = normalizeEmail(email);
    if (!isValidEmail(normalized)) {
      setLocalError('Please enter a valid email address.');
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
    } else {
      navigate('/workspace');
    }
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
    } else {
      setResetSent(true);
    }
  };

  const normalizedForLink = normalizeEmail(email);

  return (
    <div className="min-h-screen bg-slate-100 flex justify-center py-6 px-4">
      <div className="w-full bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200 flex flex-col min-h-screen relative">
        <Header brand showBack onBack={() => navigate('/', { state: { email: normalizedForLink } })} />

        <div className="p-6 flex-1 flex flex-col justify-between max-w-md w-full mx-auto">
          <div>
            <div className="mb-2">
              <span className="text-xs font-bold tracking-widest text-primary-600 uppercase">
                SIMPLIFIER
              </span>
            </div>

            <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">
              Welcome back
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              Sign in with your existing account to continue simplifying.
            </p>

            {fromEmailCheck && email && (
              <div
                role="status"
                className="mb-5 p-3 rounded-xl bg-primary-50 border border-primary-100 text-xs text-primary-900 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <CheckCircle2 size={15} className="text-primary-600 flex-shrink-0" />
                  <span className="truncate">
                    Account found for <strong>{email}</strong>
                  </span>
                </div>
                <Link
                  to="/"
                  state={{ email: normalizedForLink }}
                  className="font-semibold text-primary-600 hover:text-primary-700 whitespace-nowrap"
                >
                  Change
                </Link>
              </div>
            )}

            {(localError || authError) && (
              <div
                role="alert"
                className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 space-y-1.5"
              >
                <p>{localError || authError}</p>
                {suggestSignup && (
                  <p>
                    <Link
                      to="/signup"
                      state={normalizedForLink ? { email: normalizedForLink } : undefined}
                      className="font-semibold text-red-800 underline hover:text-red-900"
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
                className="mb-5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700"
              >
                Password reset link sent to {email}. Please check your inbox.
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

              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none text-slate-600">
                  <input
                    type="checkbox"
                    checked={rememberDevice}
                    onChange={(e) => setRememberDevice(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-600 cursor-pointer"
                  />
                  <span>Remember device</span>
                </label>

                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="font-medium text-primary-600 hover:text-primary-700 transition-colors focus-visible:outline-primary-600"
                >
                  Forgot password?
                </button>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  fullWidth
                  size="lg"
                  isLoading={isSubmitting}
                >
                  {isSubmitting ? 'Signing In...' : 'Sign In'}
                </Button>
              </div>
            </form>

            <SocialAuthButtons
              dividerLabel="OR CONTINUE WITH"
              onError={(msg) => setLocalError(msg)}
            />
          </div>

          <div className="text-center pt-8 border-t border-slate-100 mt-6 space-y-2">
            <p className="text-xs text-slate-600">
              Don&apos;t have an account?{' '}
              <Link
                to="/signup"
                state={normalizedForLink ? { email: normalizedForLink } : undefined}
                className="font-semibold text-primary-600 hover:text-primary-700 transition-colors"
              >
                Create an account
              </Link>
            </p>
            <p className="text-[11px] text-slate-500">
              <Link
                to="/"
                state={normalizedForLink ? { email: normalizedForLink } : undefined}
                className="hover:text-slate-700 underline transition-colors"
              >
                Use a different email
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
