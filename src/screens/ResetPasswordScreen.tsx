import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { AuthSplitLayout } from '../components/auth/AuthSplitLayout';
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
    <AuthSplitLayout>
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-[28px] sm:text-[32px] font-bold text-ink-heading tracking-tight leading-tight">
            Set new password
          </h1>
          <p className="text-base text-ink-body leading-relaxed">
            Choose a new password of at least 8 characters for your account.
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-red-50 border border-status-error/30 text-sm text-status-error"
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
            {isSubmitting ? 'Updating...' : 'Update Password'}
          </Button>
        </form>

        <p className="text-center text-sm text-ink-muted">
          <Link to="/login" className="font-medium text-primary hover:underline">
            Back to Log in
          </Link>
        </p>
      </div>
    </AuthSplitLayout>
  );
};
