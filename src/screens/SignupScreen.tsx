import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { Header } from '../components/common/Header';
import { SocialAuthButtons } from '../components/auth/SocialAuthButtons';
import { useAuth } from '../context/AuthContext';
import { isValidEmail, normalizeEmail } from '../lib/validation';
import { CheckCircle2, UserPlus } from 'lucide-react';

interface SignupLocationState {
  email?: string;
  fromEmailCheck?: boolean;
}

export const SignupScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signUp, authError, clearAuthError } = useAuth();

  const routeState = (location.state as SignupLocationState | null) || null;
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState(routeState?.email || '');
  const [fromEmailCheck, setFromEmailCheck] = useState(Boolean(routeState?.fromEmailCheck));
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [alreadyExistsError, setAlreadyExistsError] = useState(false);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  useEffect(() => {
    if (routeState?.email) {
      setEmail(routeState.email);
      setFromEmailCheck(Boolean(routeState.fromEmailCheck));
    }
    clearAuthError();
    setLocalError(null);
    setAlreadyExistsError(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeState?.email, routeState?.fromEmailCheck]);

  // Compute password strength
  const getPasswordStrength = (pwd: string) => {
    if (!pwd) return { label: '', color: 'bg-slate-200', score: 0 };
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    if (score <= 1) return { label: 'Weak', color: 'bg-red-500', score };
    if (score === 2 || score === 3) return { label: 'Medium', color: 'bg-amber-500', score };
    return { label: 'Strong', color: 'bg-emerald-500', score };
  };

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setAlreadyExistsError(false);
    clearAuthError();

    if (!fullName.trim()) {
      setLocalError('Please enter your full name.');
      return;
    }

    const normalized = normalizeEmail(email);
    if (!isValidEmail(normalized)) {
      setLocalError('Please enter a valid email address.');
      return;
    }

    if (password.length < 8) {
      setLocalError('Password must be at least 8 characters long.');
      return;
    }

    setIsSubmitting(true);
    const {
      error,
      needsConfirmation: confirmRequired,
      alreadyExists,
    } = await signUp(normalized, password, fullName);
    setIsSubmitting(false);

    if (error) {
      setLocalError(error.message);
      if (alreadyExists) {
        setAlreadyExistsError(true);
      }
    } else if (confirmRequired) {
      setNeedsConfirmation(true);
    } else {
      navigate('/workspace');
    }
  };

  const normalizedForLink = normalizeEmail(email);

  if (needsConfirmation) {
    return (
      <div className="min-h-screen bg-slate-100 flex justify-center py-6 px-4">
        <div className="w-full bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200 flex flex-col min-h-screen relative p-8 items-center justify-center text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-6">
            <CheckCircle2 size={36} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Check your email</h1>
          <p className="text-sm text-slate-600 leading-relaxed mb-8 max-w-xs">
            We sent a confirmation link to <span className="font-semibold text-slate-800">{email}</span>. Click the link to complete your account setup.
          </p>
          <div className="w-full max-w-xs">
            <Button
              fullWidth
              size="lg"
              onClick={() => navigate('/login', { state: { email: normalizedForLink, fromEmailCheck: true } })}
            >
              Return to Sign In
            </Button>
          </div>
        </div>
      </div>
    );
  }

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
              Create your account
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              Start simplifying complex documents, legal terms, and technical notes with clarity.
            </p>

            {fromEmailCheck && email && (
              <div
                role="status"
                className="mb-5 p-3 rounded-xl bg-primary-50 border border-primary-100 text-xs text-primary-900 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <UserPlus size={15} className="text-primary-600 flex-shrink-0" />
                  <span className="truncate">
                    New account for <strong>{email}</strong>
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
                {alreadyExistsError && (
                  <p>
                    <Link
                      to="/login"
                      state={
                        normalizedForLink
                          ? { email: normalizedForLink, fromEmailCheck: true }
                          : undefined
                      }
                      className="font-semibold text-red-800 underline hover:text-red-900"
                    >
                      Go to Login →
                    </Link>
                  </p>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <Input
                label="Full Name"
                placeholder="Jane Doe"
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (localError) setLocalError(null);
                }}
                autoComplete="name"
                autoFocus={fromEmailCheck}
                disabled={isSubmitting}
                required
              />

              <Input
                label="Work or Personal Email"
                placeholder="jane@example.com"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setFromEmailCheck(false);
                  setAlreadyExistsError(false);
                  if (localError) setLocalError(null);
                }}
                autoComplete="email"
                disabled={isSubmitting}
                required
              />

              <div>
                <Input
                  label="Password"
                  placeholder="Create a strong password"
                  type="password"
                  showPasswordToggle
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (localError) setLocalError(null);
                  }}
                  autoComplete="new-password"
                  disabled={isSubmitting}
                  required
                />

                {/* Password strength visual hint */}
                {password && (
                  <div className="mt-2 space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Password strength:</span>
                      <span className="font-semibold text-slate-700">{strength.label}</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden flex gap-1">
                      <div
                        className={`h-full transition-all duration-300 ${
                          strength.score >= 1 ? strength.color : 'bg-transparent'
                        } ${strength.score >= 1 ? 'w-1/3' : 'w-0'}`}
                      />
                      <div
                        className={`h-full transition-all duration-300 ${
                          strength.score >= 2 ? strength.color : 'bg-transparent'
                        } ${strength.score >= 2 ? 'w-1/3' : 'w-0'}`}
                      />
                      <div
                        className={`h-full transition-all duration-300 ${
                          strength.score >= 4 ? strength.color : 'bg-transparent'
                        } ${strength.score >= 4 ? 'w-1/3' : 'w-0'}`}
                      />
                    </div>
                  </div>
                )}
              </div>

              <p className="text-[11px] text-slate-500 leading-normal pt-1">
                By signing up, you agree to our{' '}
                <Link to="/privacy" className="text-primary-600 underline">
                  Terms and Ephemeral Privacy Protocol
                </Link>
                .
              </p>

              <div className="pt-2">
                <Button
                  type="submit"
                  fullWidth
                  size="lg"
                  isLoading={isSubmitting}
                >
                  {isSubmitting ? 'Creating Account...' : 'Create Account'}
                </Button>
              </div>
            </form>

            <SocialAuthButtons
              dividerLabel="OR SIGN UP WITH"
              onError={(msg) => setLocalError(msg)}
            />
          </div>

          <div className="text-center pt-8 border-t border-slate-100 mt-6 space-y-2">
            <p className="text-xs text-slate-600">
              Already have an account?{' '}
              <Link
                to="/login"
                state={normalizedForLink ? { email: normalizedForLink } : undefined}
                className="font-semibold text-primary-600 hover:text-primary-700 transition-colors"
              >
                Sign in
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
