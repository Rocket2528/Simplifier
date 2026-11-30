import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { Header } from '../components/common/Header';
import { useAuth } from '../context/AuthContext';
import { CONFIG } from '../lib/constants';

export const LoginScreen: React.FC = () => {
  const navigate = useNavigate();
  const { signInWithPassword, signInWithGoogle, resetPasswordForEmail, authError } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberDevice, setRememberDevice] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);
  const [appleTooltip, setAppleTooltip] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!email || !password) {
      setLocalError('Please enter both email and password.');
      return;
    }

    setIsSubmitting(true);
    const { error } = await signInWithPassword(email, password);
    setIsSubmitting(false);

    if (error) {
      setLocalError(error.message);
    } else {
      navigate('/workspace');
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setLocalError('Enter your email address above to receive a reset link.');
      return;
    }
    setLocalError(null);
    const { error } = await resetPasswordForEmail(email);
    if (error) {
      setLocalError(error.message);
    } else {
      setResetSent(true);
    }
  };

  const handleAppleClick = () => {
    if (!CONFIG.APPLE_SIGNIN_ENABLED) {
      setAppleTooltip(true);
      setTimeout(() => setAppleTooltip(false), 3000);
    }
  };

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
              Welcome back
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed mb-8">
              Sign in to continue simplifying.
            </p>

            {(localError || authError) && (
              <div
                role="alert"
                className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700"
              >
                {localError || authError}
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

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Email address"
                placeholder="name@example.com"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />

              <Input
                label="Password"
                placeholder="••••••••"
                type="password"
                showPasswordToggle
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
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
                  Sign In
                </Button>
              </div>
            </form>

            {/* Social Divider */}
            <div className="my-6 flex items-center justify-center relative">
              <div className="border-t border-slate-200 w-full absolute"></div>
              <span className="bg-white px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 relative z-10">
                OR CONTINUE WITH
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
              Don't have an account?{' '}
              <Link
                to="/signup"
                className="font-semibold text-primary-600 hover:text-primary-700 transition-colors"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
