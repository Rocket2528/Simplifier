import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/auth/AuthLayout';
import { BrandPanel, SimplifierLayersIcon } from '../components/auth/BrandPanel';
import { EmailForm } from '../components/auth/EmailForm';
import { SocialButtons } from '../components/auth/SocialButtons';
import { useAuth } from '../context/AuthContext';
import { isValidEmail, normalizeEmail } from '../lib/validation';

export const EmailCheckScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { checkEmailExists, authError, clearAuthError } = useAuth();

  const initialEmail =
    (location.state as { email?: string } | null)?.email || '';

  const [email, setEmail] = useState(initialEmail);
  const [isChecking, setIsChecking] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isChecking) return;
    setLocalError(null);
    clearAuthError();

    const normalized = normalizeEmail(email);
    if (!isValidEmail(normalized)) {
      setLocalError('Enter a valid email address.');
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

  return (
    <AuthLayout brandPanel={<BrandPanel />}>
      <div className="space-y-6">
        {/* Form Brand Logo */}
        <div className="inline-flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-[var(--auth-card)] border border-[var(--auth-line)] text-[var(--auth-text)] flex items-center justify-center flex-shrink-0">
            <SimplifierLayersIcon className="w-4 h-4" />
          </span>
          <span className="text-sm font-semibold tracking-tight text-[var(--auth-text)]">
            Simplifier
          </span>
        </div>

        {/* Heading & One-Line Lead */}
        <div className="space-y-2">
          <h2 className="auth-form-heading">Get started</h2>
          <p className="text-sm text-[var(--auth-muted)]">
            Enter your email to sign in or create an account.
          </p>
        </div>

        {/* Email Form */}
        <EmailForm
          email={email}
          onEmailChange={(value) => {
            setEmail(value);
            if (localError) setLocalError(null);
          }}
          onSubmit={handleContinue}
          errorMessage={localError || authError}
          isLoading={isChecking}
        />

        {/* Social Auth & Terms */}
        <SocialButtons onError={(msg) => setLocalError(msg)} />
      </div>
    </AuthLayout>
  );
};
