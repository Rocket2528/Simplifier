import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Header } from '../components/common/Header';
import { BottomNav } from '../components/common/BottomNav';
import { SourcePassage } from '../components/workspace/SourcePassage';
import { ExampleChips } from '../components/workspace/ExampleChips';
import { LoadingView } from '../components/feedback/LoadingView';
import { ErrorView } from '../components/feedback/ErrorView';
import { useSimplifier } from '../context/SimplifierContext';
import { useAuth } from '../context/AuthContext';
import { MAX_CHAR_LIMIT, MIN_CHAR_LIMIT } from '../lib/constants';
import { SessionsView } from './SessionsScreen';
import { User } from 'lucide-react';

export const WorkspaceScreen: React.FC = () => {
  const navigate = useNavigate();
  const { isAnonymous, signOut } = useAuth();
  const {
    text,
    setText,
    activeTab,
    setActiveTab,
    startSimplification,
    retryCurrent,
    clearDraft,
    clearError,
    isLoading,
    errorCode,
    errorMessage,
    sessions,
  } = useSimplifier();

  const handleSimplifyClick = async () => {
    const trimmed = text.trim();
    if (!trimmed || trimmed.length < MIN_CHAR_LIMIT) return;

    if (text.length > MAX_CHAR_LIMIT) {
      navigate('/review');
      return;
    }

    const success = await startSimplification();
    if (success) {
      navigate('/result');
    }
  };

  const handleRetry = async () => {
    const success = await retryCurrent();
    if (success) {
      navigate('/result');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex justify-center py-6 px-4">
      <div className="w-full max-w-[480px] bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200 flex flex-col min-h-[850px] relative pb-20">
        <Header
          brand
          showBack={false}
          rightAction={
            isAnonymous ? (
              <Link
                to="/login"
                className="text-xs font-semibold text-primary-600 hover:text-primary-700 px-2.5 py-1 rounded-full bg-primary-50 transition-colors"
              >
                Sign In
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => signOut()}
                className="flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-800 bg-slate-100 px-2 py-1 rounded-full"
                title="Sign out"
              >
                <User size={12} />
                <span>Account</span>
              </button>
            )
          }
        />

        {activeTab === 'sessions' ? (
          <div className="p-6 flex-1 overflow-y-auto">
            <SessionsView />
          </div>
        ) : isLoading ? (
          <div className="p-6 flex-1 flex flex-col justify-center items-center">
            <LoadingView onCancel={clearDraft} />
          </div>
        ) : errorCode ? (
          <div className="p-6 flex-1 flex flex-col justify-center items-center">
            <ErrorView
              errorCode={errorCode}
              errorMessage={errorMessage}
              onRetry={handleRetry}
              onEdit={clearError}
            />
          </div>
        ) : (
          <div className="p-6 flex-1 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">
                  Make complex text clear
                </h1>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Paste legal clauses, medical notes, or convoluted jargon. We distill the essence while preserving critical facts.
                </p>
              </div>

              {/* Source Passage Textarea Card */}
              <SourcePassage
                text={text}
                onChange={setText}
                onSubmit={handleSimplifyClick}
                disabled={isLoading}
              />

              {/* Example Snippet Chips */}
              <ExampleChips onSelectExample={(exampleText) => setText(exampleText)} />
            </div>

            {/* Privacy Footer Line */}
            <div className="pt-8 text-center">
              <Link
                to="/privacy"
                className="text-xs text-slate-500 hover:text-slate-800 transition-colors inline-block select-none"
              >
                Private session · Content is never retained or trained on
              </Link>
            </div>
          </div>
        )}

        <BottomNav
          activeTab={activeTab}
          onTabChange={setActiveTab}
          sessionCount={sessions.length}
        />
      </div>
    </div>
  );
};

