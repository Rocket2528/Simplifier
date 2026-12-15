import React from 'react';
import { Sparkles, FolderArchive } from 'lucide-react';
import { AppTab } from '../../types/simplification';

export interface BottomNavProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  sessionCount?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onTabChange,
  sessionCount = 0,
}) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-20 w-full bg-app-card border-t border-app-border px-6 py-2">
      <div className="flex items-center justify-around">
        <button
          type="button"
          onClick={() => onTabChange('simplify')}
          className={`flex items-center gap-2 px-5 py-2 rounded-full text-xs font-semibold transition-colors duration-150 ${
            activeTab === 'simplify'
              ? 'bg-brand-yellow text-brand-ink'
              : 'text-ink-muted hover:text-ink-heading'
          }`}
          aria-label="Simplify tab"
        >
          <Sparkles size={18} />
          <span>Simplify</span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('sessions')}
          className={`flex items-center gap-2 px-5 py-2 rounded-full text-xs font-semibold transition-colors duration-150 relative ${
            activeTab === 'sessions'
              ? 'bg-brand-yellow text-brand-ink'
              : 'text-ink-muted hover:text-ink-heading'
          }`}
          aria-label="Sessions tab"
        >
          <FolderArchive size={18} />
          <span>Sessions</span>
          {sessionCount > 0 && (
            <span className="ml-0.5 px-1.5 py-0.5 bg-app-bg border border-app-border text-ink-heading text-[10px] font-bold rounded-full">
              {sessionCount}
            </span>
          )}
        </button>
      </div>
    </nav>
  );
};
