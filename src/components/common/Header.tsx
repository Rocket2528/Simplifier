import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SimplifierLayersIcon } from '../auth/BrandPanel';

export interface HeaderProps {
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  rightAction?: React.ReactNode;
  brand?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  showBack = true,
  onBack,
  rightAction,
  brand = false,
}) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between px-4 py-3 bg-app-card border-b border-app-border min-h-[52px]">
      <div className="flex items-center gap-2 w-16">
        {showBack && (
          <button
            type="button"
            onClick={handleBack}
            className="p-1.5 -ml-1.5 text-ink-heading hover:bg-brand-pale rounded-lg transition-colors duration-150"
            aria-label="Go back"
          >
            <ArrowLeft size={20} />
          </button>
        )}
      </div>

      <div className="flex-1 flex justify-center">
        {brand ? (
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink-heading">
            <span className="w-6 h-6 rounded-lg bg-[var(--brand-ink)] text-[var(--brand-yellow)] flex items-center justify-center">
              <SimplifierLayersIcon className="w-3.5 h-3.5" />
            </span>
            <span>Simplifier</span>
          </span>
        ) : title ? (
          <h1 className="text-xs font-semibold tracking-wider text-ink-muted uppercase">
            {title}
          </h1>
        ) : null}
      </div>

      <div className="flex items-center justify-end gap-1.5 w-16">
        {rightAction}
      </div>
    </header>
  );
};
