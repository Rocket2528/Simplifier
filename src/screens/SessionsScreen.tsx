import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSimplifier } from '../context/SimplifierContext';
import { Clock, Trash2, ArrowRight } from 'lucide-react';

export const SessionsView: React.FC = () => {
  const navigate = useNavigate();
  const { sessions, loadSession, clearAllSessions } = useSimplifier();

  if (sessions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-4">
          <Clock size={28} />
        </div>
        <h2 className="text-lg font-bold text-slate-800 mb-1">No Active Sessions</h2>
        <p className="text-xs text-slate-500 max-w-xs mb-6 leading-relaxed">
          Simplifications made during this browser session appear here temporarily. Everything is cleared when you close your browser tab.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Current Browser Session</h2>
          <p className="text-[11px] text-slate-400">
            Ephemeral history · Cleared on tab close · Never saved to database
          </p>
        </div>
        <button
          type="button"
          onClick={clearAllSessions}
          className="text-slate-400 hover:text-red-600 p-1 rounded transition-colors"
          title="Clear session history"
          aria-label="Clear session history"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <div className="space-y-3">
        {sessions.map((item) => (
          <div
            key={item.id}
            onClick={() => {
              loadSession(item);
              navigate('/result');
            }}
            className="p-3.5 bg-white border border-slate-200 rounded-xl hover:border-primary-400 hover:shadow-xs transition-all cursor-pointer flex items-center justify-between group"
          >
            <div className="pr-3 flex-1 overflow-hidden">
              <h3 className="text-xs font-semibold text-slate-900 truncate mb-1">
                {item.result.title}
              </h3>
              <p className="text-[11px] text-slate-500 truncate font-mono">
                {item.originalText.slice(0, 90)}...
              </p>
            </div>
            <ArrowRight size={16} className="text-slate-400 group-hover:text-primary-600 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
};
