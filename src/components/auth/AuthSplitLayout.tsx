import React from 'react';
import { SimplifierLogo } from '../common/AppShell';
import { ArrowRight } from 'lucide-react';

export interface AuthSplitLayoutProps {
  children: React.ReactNode;
}

/**
 * Shared split-screen layout for authentication pages.
 * Left: dark navy (#0B1B3F) brand panel with logo, headline, supporting line, and simple preview card (hidden on mobile).
 * Right: clean white form container.
 */
export const AuthSplitLayout: React.FC<AuthSplitLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-app-bg flex items-center justify-center p-4 sm:p-6 font-sans">
      <div className="w-full max-w-5xl bg-app-card border border-app-border rounded-xl shadow-sm overflow-hidden flex flex-col md:flex-row">
        {/* Left Navy Brand Panel */}
        <div className="w-full md:w-[46%] bg-app-navy text-white p-6 sm:p-10 flex flex-col justify-between gap-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center text-white">
                <SimplifierLogo className="w-5 h-5" />
              </span>
              <span className="text-base font-semibold tracking-tight text-white">
                Simplifier
              </span>
            </div>

            <div className="space-y-2 pt-2">
              <h2 className="text-2xl sm:text-[28px] font-bold tracking-tight leading-snug text-white">
                Understand complex text in plain words.
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Paste contracts, medical notes, or bank letters and get clear, accurate summaries with key dates and numbers preserved.
              </p>
            </div>
          </div>

          {/* Simple Product Preview Card (hidden on mobile) */}
          <div className="hidden md:block bg-white rounded-xl border border-app-border p-4 text-ink-body space-y-3">
            <div className="text-xs font-medium text-ink-muted uppercase tracking-wider">
              Example Output
            </div>
            <p className="text-xs text-ink-muted line-through leading-relaxed">
              &ldquo;The Lessee shall remit quarterly assessments within 14 calendar days prior to March 31, 2026.&rdquo;
            </p>
            <div className="flex items-center gap-1.5 text-xs font-medium text-primary">
              <ArrowRight size={14} />
              <span>Plain-English Summary</span>
            </div>
            <p className="text-sm font-medium text-ink-heading leading-relaxed">
              Pay your quarterly fee within{' '}
              <span className="bg-primary-tint text-primary px-1 rounded">14 days</span> of notice before{' '}
              <span className="bg-primary-tint text-primary px-1 rounded">March 31, 2026</span>.
            </p>
          </div>

          <p className="hidden md:block text-xs text-slate-400">
            Zero-retention processing · Your documents stay private.
          </p>
        </div>

        {/* Right Clean White Form */}
        <div className="w-full md:w-[54%] bg-app-card p-6 sm:p-10 flex items-center justify-center">
          <div className="w-full max-w-[400px]">{children}</div>
        </div>
      </div>
    </div>
  );
};
