import React from 'react';
import { DemoCard } from './DemoCard';

export const SimplifierLayersIcon: React.FC<{ className?: string }> = ({
  className = 'w-4 h-4',
}) => (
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

export const BrandPanel: React.FC = () => {
  return (
    <section aria-label="Simplifier overview" className="auth-brand-panel">
      {/* Top Brand Logo + Wordmark */}
      <div className="inline-flex items-center gap-2.5 self-start">
        <span className="w-7 h-7 rounded-lg bg-[var(--brand-ink)] text-[var(--brand-yellow)] flex items-center justify-center flex-shrink-0">
          <SimplifierLayersIcon className="w-4 h-4" />
        </span>
        <span className="text-sm font-semibold tracking-tight text-[var(--brand-ink)]">
          Simplifier
        </span>
      </div>

      {/* Headline + Supporting Line + Interactive Demo */}
      <div className="space-y-6 my-auto py-4">
        <div className="space-y-4">
          <h1 className="auth-headline">
            Say it{' '}
            <em className="italic underline decoration-2 underline-offset-4">
              plainly.
            </em>
          </h1>
          <p className="text-[15px] leading-relaxed text-[var(--brand-ink)] max-w-[36ch]">
            Paste contracts, policies or technical notes. Get a version you can act on, with every fact kept.
          </p>
        </div>

        <DemoCard />
      </div>

      {/* Footer Line */}
      <p className="auth-brand-footer text-xs text-[var(--brand-ink)] opacity-80">
        Your text is never used to train models.
      </p>
    </section>
  );
};
