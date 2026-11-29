import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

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
    <header className="sticky top-0 z-20 flex items-center justify-between px-4 py-3 bg-white/90 backdrop-blur-md border-b border-slate-100 min-h-[52px]">
      <div className="flex items-center gap-2 w-16">
        {showBack && (
          <button
            type="button"
            onClick={handleBack}
            className="p-1.5 -ml-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-colors focus-visible:outline-primary-600"
            aria-label="Go back"
          >
            <ArrowLeft size={20} />
          </button>
        )}
      </div>

      <div className="flex-1 text-center">
        {brand ? (
          <span className="text-xs font-bold tracking-widest text-primary-600 uppercase">
            SIMPLIFIER
          </span>
        ) : title ? (
          <h1 className="text-xs font-bold tracking-wider text-slate-600 uppercase">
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
