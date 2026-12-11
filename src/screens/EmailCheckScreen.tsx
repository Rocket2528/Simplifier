import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { SocialAuthButtons } from '../components/auth/SocialAuthButtons';
import { useAuth } from '../context/AuthContext';
import { isValidEmail, normalizeEmail } from '../lib/validation';
import { ArrowDown, ArrowRight, MailCheck } from 'lucide-react';

const SimplifierLogoMark: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 2L2 7l10 5 10-5-10-5z" />
    <path d="M2 17l10 5 10-5" />
    <path d="M2 12l10 5 10-5" />
  </svg>
);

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
    <div className="min-h-screen bg-slate-100 flex items-stretch justify-center p-4 sm:p-6">
      <div className="w-full max-w-6xl bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200/90 flex flex-col min-[900px]:flex-row">
        {/* Left 55%: Brand & Preview Panel */}
        <div className="w-full min-[900px]:w-[55%] p-4 sm:p-5 flex">
          <div className="w-full rounded-3xl bg-gradient-to-br from-[#163172] via-[#2B59C3] to-[#3B82F6] text-white p-7 sm:p-10 flex flex-col justify-between gap-8 shadow-lg">
            {/* Top Brand Logo & Tagline */}
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/15 border border-white/25 backdrop-blur-sm flex items-center justify-center shadow-sm">
                  <SimplifierLogoMark className="w-5 h-5 text-white" />
                </div>
                <span className="text-sm font-bold tracking-widest uppercase text-white">
                  Simplifier
                </span>
              </div>

              <div className="space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-blue-100">
                  AI Information Simplifier
                </p>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight leading-[1.15] text-white">
                  Turn complex information into clear understanding.
                </h2>
              </div>
            </div>

            {/* Frosted-Glass Preview Card */}
            <div className="space-y-4">
              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-5 shadow-lg space-y-3.5">
                <div className="space-y-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-100/80">
                    Dense Source
                  </span>
                  <p className="text-xs sm:text-[13px] text-blue-50/90 leading-relaxed">
                    &ldquo;The Lessee shall remit quarterly maintenance assessments within 14 calendar days of written notice prior to cure-period expiration on March 31, 2026.&rdquo;
                  </p>
                </div>

                <div className="flex items-center justify-center">
                  <div className="w-7 h-7 rounded-full bg-white/15 border border-white/25 flex items-center justify-center">
                    <ArrowDown size={14} className="text-white" />
                  </div>
                </div>

                <div className="rounded-2xl bg-white/15 border border-white/20 p-3.5 space-y-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-emerald-100 text-[11px] font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-300" />
                    Simplified
                  </span>
                  <p className="text-xs sm:text-sm font-medium text-white leading-relaxed">
                    Pay your quarterly upkeep fee within 14 days of notice before the March 31, 2026 deadline.
                  </p>
                </div>
              </div>

              {/* Three Small Stat Tiles */}
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 px-3 py-3 text-center">
                  <div className="text-sm sm:text-base font-bold text-white">1 Input</div>
                  <div className="text-[11px] text-blue-100/85">Paste any text</div>
                </div>
                <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 px-3 py-3 text-center">
                  <div className="text-sm sm:text-base font-bold text-white">3 Levels</div>
                  <div className="text-[11px] text-blue-100/85">Structured clarity</div>
                </div>
                <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 px-3 py-3 text-center">
                  <div className="text-sm sm:text-base font-bold text-white">Plain Language</div>
                  <div className="text-[11px] text-blue-100/85">Facts preserved</div>
                </div>
              </div>
            </div>

            {/* Panel Footer */}
            <p className="text-xs text-blue-100/80 font-medium">
              Clarity first. Privacy by design.
            </p>
          </div>
        </div>

        {/* Right 45%: Vertically Centered Auth Form */}
        <div className="w-full min-[900px]:w-[45%] bg-white p-6 sm:p-10 flex items-center justify-center">
          <div className="w-full max-w-[420px] mx-auto">
            {/* Top Logo */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-600 shadow-sm">
                  <SimplifierLogoMark className="w-5 h-5" />
                </div>
                <span className="text-sm font-bold tracking-widest uppercase text-primary-600">
                  Simplifier
                </span>
              </div>

              {activeUserEmail && (
                <Link
                  to="/workspace"
                  className="text-xs font-semibold text-primary-600 hover:text-primary-700 whitespace-nowrap"
                >
                  Workspace
                </Link>
              )}
            </div>

            {activeUserEmail && (
              <div className="mb-5 p-3 rounded-2xl bg-primary-50 border border-primary-100 flex items-center justify-between gap-3 shadow-sm">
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

            <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">
              Get started
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed mb-7">
              Enter your email address to sign in to an existing account or create a new one.
            </p>

            {(localError || authError) && (
              <div
                role="alert"
                className="mb-5 p-3 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700"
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

            <p className="text-center text-[11px] text-slate-400 mt-4">
              Returning or new?{' '}
              <Link
                to="/login"
                state={email ? { email: normalizeEmail(email) } : undefined}
                className="font-medium text-slate-500 hover:text-primary-600 underline transition-colors"
              >
                Log in
              </Link>{' '}
              or{' '}
              <Link
                to="/signup"
                state={email ? { email: normalizeEmail(email) } : undefined}
                className="font-medium text-slate-500 hover:text-primary-600 underline transition-colors"
              >
                create an account
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
