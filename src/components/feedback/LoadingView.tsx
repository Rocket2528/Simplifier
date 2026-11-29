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
      {/* Pulsing AI Brand Orb */}
      <div className="relative flex items-center justify-center">
        <div className="w-20 h-20 rounded-full bg-primary-100 animate-ping opacity-50 absolute" />
        <div className="w-16 h-16 rounded-full bg-primary-600 text-white flex items-center justify-center shadow-lg relative z-10">
          <Sparkles size={28} className="animate-pulse" />
        </div>
      </div>

      <div className="space-y-2 max-w-xs">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
          Simplifying...
        </h2>
        <p className="text-xs text-slate-500 leading-relaxed">
          Distilling plain-English meaning while verifying facts, dates, and numbers.
        </p>
      </div>

      {onCancel && (
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-200 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
        >
          <X size={14} />
          <span>Cancel</span>
        </button>
      )}
    </div>
  );
};
