import React from 'react';

export interface EmailFormProps {
  email: string;
  onEmailChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  errorMessage: string | null;
  isLoading: boolean;
}

export const EmailForm: React.FC<EmailFormProps> = ({
  email,
  onEmailChange,
  onSubmit,
  errorMessage,
  isLoading,
}) => {
  const inputId = 'auth-email-input';
  const errorId = 'auth-email-error';

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <label
          htmlFor={inputId}
          className="block text-xs font-medium text-[var(--auth-text)]"
        >
          Email address
        </label>

        <input
          id={inputId}
          type="email"
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          placeholder="name@example.com"
          autoComplete="email"
          autoFocus
          disabled={isLoading}
          aria-invalid={Boolean(errorMessage)}
          aria-describedby={errorMessage ? errorId : undefined}
          className="auth-input w-full h-12 px-3.5 text-sm"
          required
        />

        <div
          id={errorId}
          aria-live="polite"
          className="min-h-[18px] text-xs font-medium text-[var(--auth-error)]"
        >
          {errorMessage || ''}
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="auth-btn w-full h-12 px-4 text-sm font-semibold bg-[var(--auth-btn-bg)] text-[var(--auth-btn-text)] flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
      >
        {isLoading ? (
          <>
            <svg
              className="animate-spin h-4 w-4 text-current"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span>Checking email...</span>
          </>
        ) : (
          <span>Continue with email →</span>
        )}
      </button>
    </form>
  );
};
