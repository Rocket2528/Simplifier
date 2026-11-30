import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { Header } from '../components/common/Header';
import { useAuth } from '../context/AuthContext';
import { CONFIG } from '../lib/constants';
import { CheckCircle2 } from 'lucide-react';

export const SignupScreen: React.FC = () => {
  const navigate = useNavigate();
  const { signUp, signInWithGoogle, authError } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [appleTooltip, setAppleTooltip] = useState(false);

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

    if (password.length < 8) {
      setLocalError('Password must be at least 8 characters long.');
      return;
    }

    setIsSubmitting(true);
    const { error, needsConfirmation: confirmRequired } = await signUp(email, password, fullName);
    setIsSubmitting(false);

    if (error) {
      setLocalError(error.message);
    } else if (confirmRequired) {
      setNeedsConfirmation(true);
    } else {
      navigate('/workspace');
    }
  };

  const handleAppleClick = () => {
    if (!CONFIG.APPLE_SIGNIN_ENABLED) {
      setAppleTooltip(true);
      setTimeout(() => setAppleTooltip(false), 3000);
    }
  };

  if (needsConfirmation) {
    return (
      <div className="min-h-screen bg-slate-100 flex justify-center py-6 px-4">
        <div className="w-full max-w-[480px] bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200 flex flex-col min-h-[850px] relative p-8 items-center justify-center text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-6">
            <CheckCircle2 size={36} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Check your email</h1>
          <p className="text-sm text-slate-600 leading-relaxed mb-8 max-w-xs">
            We sent a confirmation link to <span className="font-semibold text-slate-800">{email}</span>. Click the link to complete your account setup.
          </p>
          <Button fullWidth size="lg" onClick={() => navigate('/login')}>
            Return to Sign In
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex justify-center py-6 px-4">
      <div className="w-full max-w-[480px] bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200 flex flex-col min-h-[850px] relative">
        <Header brand showBack onBack={() => navigate('/')} />

        <div className="p-6 flex-1 flex flex-col justify-between">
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

            {(localError || authError) && (
              <div
                role="alert"
                className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700"
              >
                {localError || authError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Full Name"
                placeholder="Jane Doe"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
                required
              />

              <Input
                label="Work or Personal Email"
                placeholder="jane@example.com"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />

              <div>
                <Input
                  label="Password"
                  placeholder="Create a strong password"
                  type="password"
                  showPasswordToggle
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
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
                  Create Account
                </Button>
              </div>
            </form>

            {/* Social Divider */}
            <div className="my-6 flex items-center justify-center relative">
              <div className="border-t border-slate-200 w-full absolute"></div>
              <span className="bg-white px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 relative z-10">
                OR SIGN UP WITH
              </span>
            </div>

            {/* Social Buttons */}
            <div className="grid grid-cols-2 gap-3 relative">
              <Button
                variant="outline"
                size="md"
                onClick={signInWithGoogle}
                leftIcon={
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.03 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                    />
                  </svg>
                }
              >
                Google
              </Button>

              <div className="relative">
                <Button
                  variant="outline"
                  size="md"
                  fullWidth
                  onClick={handleAppleClick}
                  leftIcon={
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.65-.79 1.1-1.89.98-3-.95.04-2.07.64-2.73 1.43-.58.68-1.1 1.77-.96 2.85 1.05.08 2.11-.53 2.71-1.28z" />
                    </svg>
                  }
                >
                  Apple
                </Button>

                {appleTooltip && (
                  <div className="absolute -top-9 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[11px] px-2.5 py-1 rounded-md shadow-md whitespace-nowrap z-20">
                    Apple sign-in coming soon!
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="text-center pt-8 border-t border-slate-100 mt-6">
            <p className="text-xs text-slate-600">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-primary-600 hover:text-primary-700 transition-colors"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
