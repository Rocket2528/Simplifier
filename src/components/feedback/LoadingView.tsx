import React from 'react';
import { Sparkles, X } from 'lucide-react';

export interface LoadingViewProps {
  onCancel?: () => void;
}

export const LoadingView: React.FC<LoadingViewProps> = ({ onCancel }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center py-20 px-6 text-center space-y-6"
    >
      <div className="w-14 h-14 rounded-xl bg-brand-yellow text-brand-ink border-[1.5px] border-brand-ink flex items-center justify-center">
        <Sparkles size={24} />
      </div>

      <div className="space-y-2 max-w-xs">
        <h2 className="text-xl font-bold text-ink-heading tracking-tight">
          Simplifying...
        </h2>
        <p className="text-sm text-ink-muted leading-relaxed">
          Distilling plain-English meaning while verifying facts, dates, and numbers.
        </p>
      </div>

      {onCancel && (
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border-[1.5px] border-app-border text-xs font-semibold text-ink-heading hover:bg-brand-pale transition-colors duration-150"
        >
          <X size={14} />
          <span>Cancel</span>
        </button>
      )}
    </div>
  );
};
