import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/auth/AuthLayout';
import { BrandPanel, SimplifierLayersIcon } from '../components/auth/BrandPanel';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const ResetPasswordScreen: React.FC = () => {
  const navigate = useNavigate();
  const { updatePassword } = useAuth();
  const { showToast } = useToast();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg(null);

    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    const { error } = await updatePassword(password);
    setIsSubmitting(false);

    if (error) {
      setErrorMsg(error.message);
      showToast(error.message, 'error');
      return;
    }

    showToast('Password updated. You can now sign in.', 'success');
    navigate('/workspace', { replace: true });
  };

  return (
    <AuthLayout brandPanel={<BrandPanel />}>
      <div className="space-y-6">
        <div className="inline-flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-[var(--brand-ink)] text-[var(--brand-yellow)] flex items-center justify-center flex-shrink-0">
            <SimplifierLayersIcon className="w-4 h-4" />
          </span>
          <span className="text-sm font-semibold tracking-tight text-[var(--text)]">
            Simplifier
          </span>
        </div>

        <div className="space-y-1.5">
          <h2 className="auth-form-heading">Reset password</h2>
          <p className="text-sm text-[var(--muted)]">
            Choose a new password of at least 8 characters for your account.
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            aria-live="polite"
            className="p-3 rounded-lg border border-status-error text-xs font-medium text-status-error"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label="New password"
            placeholder="Minimum 8 characters"
            type="password"
            showPasswordToggle
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            disabled={isSubmitting}
            required
          />

          <Input
            label="Confirm new password"
            placeholder="Re-enter password"
            type="password"
            showPasswordToggle
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            disabled={isSubmitting}
            required
          />

          <Button type="submit" fullWidth size="lg" isLoading={isSubmitting}>
            {isSubmitting ? 'Updating...' : 'Update password'}
          </Button>
        </form>

        <Button
          type="button"
          variant="outline"
          fullWidth
          size="md"
          onClick={() => navigate('/login')}
        >
          Back to Log in
        </Button>
      </div>
    </AuthLayout>
  );
};
