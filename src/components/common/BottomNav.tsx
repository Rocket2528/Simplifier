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
    <nav className="fixed bottom-0 left-0 right-0 z-20 max-w-[480px] mx-auto bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-6 py-2">
      <div className="flex items-center justify-around">
        <button
          type="button"
          onClick={() => onTabChange('simplify')}
          className={`flex items-center gap-2 px-5 py-2 rounded-full text-xs font-semibold transition-all ${
            activeTab === 'simplify'
              ? 'text-primary-600 bg-primary-50'
              : 'text-slate-500 hover:text-slate-800'
          }`}
          aria-label="Simplify tab"
        >
          <Sparkles size={18} className={activeTab === 'simplify' ? 'text-primary-600' : 'text-slate-400'} />
          <span>Simplify</span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('sessions')}
          className={`flex items-center gap-2 px-5 py-2 rounded-full text-xs font-semibold transition-all relative ${
            activeTab === 'sessions'
              ? 'text-primary-600 bg-primary-50'
              : 'text-slate-500 hover:text-slate-800'
          }`}
          aria-label="Sessions tab"
        >
          <FolderArchive size={18} className={activeTab === 'sessions' ? 'text-primary-600' : 'text-slate-400'} />
          <span>Sessions</span>
          {sessionCount > 0 && (
            <span className="ml-0.5 px-1.5 py-0.2 bg-slate-200 text-slate-700 text-[10px] font-bold rounded-full">
              {sessionCount}
            </span>
          )}
        </button>
      </div>
    </nav>
  );
};
