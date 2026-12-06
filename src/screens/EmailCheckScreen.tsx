import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { Header } from '../components/common/Header';
import { SocialAuthButtons } from '../components/auth/SocialAuthButtons';
import { useAuth } from '../context/AuthContext';
import { isValidEmail, normalizeEmail } from '../lib/validation';
import { ArrowRight, MailCheck } from 'lucide-react';

export const EmailCheckScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAnonymous, checkEmailExists, authError, clearAuthError } = useAuth();

  const initialEmail =
    (location.state as { email?: string } | null)?.email || '';

  const [email, setEmail] = useState(initialEmail);
  const [isChecking, setIsChecking] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearAuthError();

    const normalized = normalizeEmail(email);
    if (!isValidEmail(normalized)) {
      setLocalError('Please enter a valid email address.');
      return;
    }

    setIsChecking(true);
    const { exists, error } = await checkEmailExists(normalized);
    setIsChecking(false);

    if (error || exists === null) {
      setLocalError(
        error?.message || 'Unable to verify email right now. Please try again.'
      );
      return;
    }

    if (exists) {
      navigate('/login', {
        state: {
          email: normalized,
          fromEmailCheck: true,
        },
      });
    } else {
      navigate('/signup', {
        state: {
          email: normalized,
          fromEmailCheck: true,
        },
      });
    }
  };

  const activeUserEmail = !isAnonymous ? user?.email : undefined;

  return (
    <div className="min-h-screen bg-slate-100 flex justify-center py-6 px-4">
      <div className="w-full bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200 flex flex-col min-h-screen relative">
        <Header
          brand
          showBack={false}
          rightAction={
            activeUserEmail ? (
              <Link
                to="/workspace"
                className="text-xs font-semibold text-primary-600 hover:text-primary-700 whitespace-nowrap"
              >
                Workspace
              </Link>
            ) : undefined
          }
        />

        <div className="p-6 flex-1 flex flex-col justify-between max-w-md w-full mx-auto">
          <div>
            {activeUserEmail && (
              <div className="mb-5 p-3 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-between gap-3">
                <div className="text-xs text-primary-900 truncate">
                  Signed in as <span className="font-semibold">{activeUserEmail}</span>
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => navigate('/workspace')}
                  rightIcon={<ArrowRight size={14} />}
                >
                  Open
                </Button>
              </div>
            )}

            <div className="mb-2">
              <span className="text-xs font-bold tracking-widest text-primary-600 uppercase">
                SIMPLIFIER
              </span>
            </div>

            <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">
              Get started
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed mb-8">
              Enter your email address to sign in to an existing account or create a new one.
            </p>

            {(localError || authError) && (
              <div
                role="alert"
                className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700"
              >
                {localError || authError}
              </div>
            )}

            <form onSubmit={handleContinue} className="space-y-4" noValidate>
              <Input
                label="Email address"
                placeholder="name@example.com"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (localError) setLocalError(null);
                }}
                autoComplete="email"
                autoFocus
                disabled={isChecking}
                required
              />

              <div className="flex items-start gap-2 text-[11px] text-slate-500 pt-0.5">
                <MailCheck size={14} className="text-primary-600 flex-shrink-0 mt-0.5" />
                <span>
                  We&apos;ll check whether this email already has an account and route you to the right step.
                </span>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  fullWidth
                  size="lg"
                  isLoading={isChecking}
                  rightIcon={<ArrowRight size={18} />}
                >
                  {isChecking ? 'Checking email...' : 'Continue with Email'}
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
              Already have an account?{' '}
              <Link
                to="/login"
                state={email ? { email: normalizeEmail(email) } : undefined}
                className="font-semibold text-primary-600 hover:text-primary-700 transition-colors"
              >
                Log in
              </Link>
              <span className="mx-2 text-slate-300">•</span>
              <Link
                to="/signup"
                state={email ? { email: normalizeEmail(email) } : undefined}
                className="font-semibold text-primary-600 hover:text-primary-700 transition-colors"
              >
                Create account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
