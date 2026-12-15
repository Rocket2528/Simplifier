import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/common/AppShell';
import { Button } from '../components/common/Button';
import { useSimplifier } from '../context/SimplifierContext';
import { useToast } from '../context/ToastContext';
import { ArrowRight, Clock, Plus, Trash2 } from 'lucide-react';

export const SessionsView: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const {
    sessions,
    isHistoryLoading,
    loadSession,
    deleteSessionItem,
    clearAllSessions,
  } = useSimplifier();

  if (isHistoryLoading) {
    return (
      <div className="space-y-3" aria-busy="true">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="p-4 bg-app-card border border-app-border rounded-xl space-y-2 animate-pulse"
          >
            <div className="h-4 w-48 bg-app-border rounded" />
            <div className="h-3 w-full bg-app-border rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (sessions.length === 0) {
    return (
      <div className="bg-app-card border-[1.5px] border-app-border rounded-xl flex flex-col items-center justify-center py-16 px-6 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-brand-yellow text-brand-ink border border-brand-ink flex items-center justify-center">
          <Clock size={22} />
        </div>
        <div className="space-y-1 max-w-sm">
          <h2 className="text-xl font-semibold text-ink-heading">No Saved History Yet</h2>
          <p className="text-sm text-ink-muted leading-relaxed">
            Your simplified explanations will appear here so you can revisit them anytime.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => navigate('/workspace')}
          leftIcon={<Plus size={16} />}
        >
          Simplify a text
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-app-border">
        <div>
          <h2 className="text-xl font-semibold text-ink-heading">Saved Simplifications</h2>
          <p className="text-sm text-ink-muted">
            Only visible to your account · {sessions.length}{' '}
            {sessions.length === 1 ? 'item' : 'items'}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={async () => {
            await clearAllSessions();
            showToast('History cleared.', 'info');
          }}
          leftIcon={<Trash2 size={14} />}
        >
          Clear all
        </Button>
      </div>

      <div className="space-y-3">
        {sessions.map((item) => (
          <div
            key={item.id}
            className="p-4 bg-app-card border-[1.5px] border-app-border rounded-xl hover:border-brand-ink transition-colors duration-150 flex items-center justify-between gap-4 border-l-4 border-l-brand-yellow"
          >
            <button
              type="button"
              onClick={() => {
                loadSession(item);
                navigate('/result');
              }}
              className="flex-1 text-left min-w-0 space-y-1"
            >
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-ink-heading truncate">
                  {item.result.title}
                </h3>
                {item.level && (
                  <span className="text-[11px] font-semibold bg-brand-yellow text-brand-ink px-2 py-0.5 rounded-full flex-shrink-0">
                    {item.level}
                  </span>
                )}
              </div>
              <p className="text-xs text-ink-muted truncate">
                {item.originalText.slice(0, 110)}
              </p>
              <p className="text-xs text-ink-muted">
                {new Date(item.timestamp).toLocaleString()}
              </p>
            </button>

            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={async () => {
                  await deleteSessionItem(item.id);
                  showToast('Removed from history.', 'info');
                }}
                className="p-2 text-ink-muted hover:text-status-error rounded-lg transition-colors duration-150"
                aria-label={`Delete ${item.result.title}`}
              >
                <Trash2 size={15} />
              </button>
              <button
                type="button"
                onClick={() => {
                  loadSession(item);
                  navigate('/result');
                }}
                className="p-2 text-ink-heading hover:bg-brand-yellow rounded-lg transition-colors duration-150"
                aria-label={`Open ${item.result.title}`}
              >
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const HistoryScreen: React.FC = () => {
  return (
    <AppShell>
      <div className="max-w-[780px] mx-auto space-y-6">
        <div className="space-y-1">
          <h1 className="font-serif text-[34px] sm:text-[42px] font-normal text-ink-heading tracking-tight">
            History
          </h1>
          <p className="text-base text-ink-muted">
            Review or reopen your past plain-English explanations.
          </p>
        </div>
        <SessionsView />
      </div>
    </AppShell>
  );
};
