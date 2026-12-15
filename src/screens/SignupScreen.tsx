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
import { CheckCircle2, UserPlus } from 'lucide-react';

interface SignupLocationState {
  email?: string;
  fromEmailCheck?: boolean;
}

export const SignupScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signUp, authError, clearAuthError } = useAuth();
  const { showToast } = useToast();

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

  const getPasswordStrength = (pwd: string) => {
    if (!pwd) return { label: '', color: 'bg-app-border', score: 0 };
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    if (score <= 1) return { label: 'Weak', color: 'bg-status-error', score };
    if (score === 2 || score === 3) return { label: 'Medium', color: 'bg-status-warning', score };
    return { label: 'Strong', color: 'bg-status-success', score };
  };

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setLocalError(null);
    setAlreadyExistsError(false);
    clearAuthError();

    if (!fullName.trim()) {
      setLocalError('Please enter your full name.');
      return;
    }

    const normalized = normalizeEmail(email);
    if (!isValidEmail(normalized)) {
      setLocalError('Enter a valid email address.');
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
      return;
    }

    if (confirmRequired) {
      setNeedsConfirmation(true);
      showToast('Confirmation email sent.', 'info');
      return;
    }

    showToast('Account created successfully.', 'success');
    navigate('/workspace', { replace: true });
  };

  const normalizedForLink = normalizeEmail(email);

  if (needsConfirmation) {
    return (
      <AuthLayout brandPanel={<BrandPanel />}>
        <div className="text-center space-y-6 py-4">
          <div className="w-12 h-12 rounded-xl bg-brand-pale text-brand-ink flex items-center justify-center mx-auto border border-app-border">
            <CheckCircle2 size={26} />
          </div>
          <div className="space-y-2">
            <h2 className="auth-form-heading">Check your email</h2>
            <p className="text-sm text-ink-muted leading-relaxed">
              We sent a confirmation link to{' '}
              <span className="font-semibold text-ink-heading">{email}</span>. Click it to activate your account.
            </p>
          </div>
          <Button
            fullWidth
            size="lg"
            onClick={() =>
              navigate('/login', {
                state: { email: normalizedForLink, fromEmailCheck: true },
              })
            }
          >
            Return to Log in
          </Button>
        </div>
      </AuthLayout>
    );
  }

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
          <h2 className="auth-form-heading">Create account</h2>
          <p className="text-sm text-[var(--muted)]">
            Register to simplify documents and save your history securely.
          </p>
        </div>

        {fromEmailCheck && email && (
          <div
            role="status"
            className="p-3 rounded-lg bg-brand-pale border border-app-border text-xs text-ink-heading flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2 min-w-0">
              <UserPlus size={15} className="text-ink-heading flex-shrink-0" />
              <span className="truncate">
                New account for <strong>{email}</strong>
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
            {alreadyExistsError && (
              <p>
                <Link
                  to="/login"
                  state={
                    normalizedForLink
                      ? { email: normalizedForLink, fromEmailCheck: true }
                      : undefined
                  }
                  className="font-semibold underline text-ink-heading"
                >
                  Go to Log in →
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
            label="Email address"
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
              placeholder="Minimum 8 characters"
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

            {password && (
              <div className="mt-2 space-y-1">
                <div className="flex items-center justify-between text-xs text-ink-muted">
                  <span>Password strength</span>
                  <span className="font-semibold text-ink-heading">{strength.label}</span>
                </div>
                <div className="h-1.5 w-full bg-app-border rounded-full overflow-hidden flex gap-1">
                  <div
                    className={`h-full transition-all duration-150 ${
                      strength.score >= 1 ? strength.color : 'bg-transparent'
                    } ${strength.score >= 1 ? 'w-1/3' : 'w-0'}`}
                  />
                  <div
                    className={`h-full transition-all duration-150 ${
                      strength.score >= 2 ? strength.color : 'bg-transparent'
                    } ${strength.score >= 2 ? 'w-1/3' : 'w-0'}`}
                  />
                  <div
                    className={`h-full transition-all duration-150 ${
                      strength.score >= 4 ? strength.color : 'bg-transparent'
                    } ${strength.score >= 4 ? 'w-1/3' : 'w-0'}`}
                  />
                </div>
              </div>
            )}
          </div>

          <p className="text-xs text-ink-muted leading-normal">
            By signing up, you agree to our{' '}
            <Link to="/privacy" className="text-ink-heading underline">
              Terms and Privacy Policy
            </Link>
            .
          </p>

          <Button type="submit" fullWidth size="lg" isLoading={isSubmitting}>
            {isSubmitting ? 'Creating Account...' : 'Create account'}
          </Button>
        </form>

        <SocialButtons onError={(msg) => setLocalError(msg)} showTerms={false} />

        {/* Visible Log in CTA */}
        <div className="space-y-2.5 pt-2 border-t border-app-border">
          <p className="text-center text-xs text-ink-muted">
            Already have an account?
          </p>
          <Button
            type="button"
            variant="outline"
            fullWidth
            size="md"
            onClick={() =>
              navigate('/login', {
                state: normalizedForLink ? { email: normalizedForLink } : undefined,
              })
            }
          >
            Log in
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
