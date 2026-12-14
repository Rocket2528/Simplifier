import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { History, LogOut, Shield, User } from 'lucide-react';

export interface AppShellProps {
  children: React.ReactNode;
}

export const SimplifierLogo: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 2L2 7l10 5 10-5-10-5z" />
    <path d="M2 17l10 5 10-5" />
    <path d="M2 12l10 5 10-5" />
  </svg>
);

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const { user, isAnonymous, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isSignedIn = Boolean(user && !isAnonymous);

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  const navLinkClass = (path: string) => {
    const active = location.pathname === path;
    return `inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium transition-colors duration-150 ${
      active
        ? 'bg-primary-tint text-primary'
        : 'text-ink-body hover:text-ink-heading hover:bg-slate-100'
    }`;
  };

  return (
    <div className="min-h-screen bg-app-bg text-ink-body font-sans flex flex-col">
      {/* Top Navbar */}
      <header className="bg-app-card border-b border-app-border sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            to={isSignedIn ? '/workspace' : '/'}
            className="inline-flex items-center gap-2 text-ink-heading font-semibold text-base tracking-tight flex-shrink-0"
          >
            <span className="w-8 h-8 rounded-lg bg-primary-tint text-primary flex items-center justify-center">
              <SimplifierLogo className="w-4 h-4" />
            </span>
            <span>Simplifier</span>
          </Link>

          <nav aria-label="Main navigation" className="flex items-center gap-1 sm:gap-2 overflow-x-auto">
            <Link to="/history" className={navLinkClass('/history')}>
              <History size={16} />
              <span>History</span>
            </Link>
            <Link to="/privacy" className={navLinkClass('/privacy')}>
              <Shield size={16} />
              <span>Privacy</span>
            </Link>

            {isSignedIn ? (
              <div className="flex items-center gap-2 pl-2 ml-1 border-l border-app-border">
                <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-ink-muted max-w-[160px] truncate">
                  <User size={14} />
                  <span className="truncate">{user?.email}</span>
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium text-ink-body hover:text-status-error hover:bg-red-50 transition-colors duration-150"
                  aria-label="Log out"
                >
                  <LogOut size={16} />
                  <span className="hidden sm:inline">Log out</span>
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                className="ml-1 inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium bg-primary text-white hover:bg-primary-hover transition-colors duration-150"
              >
                Log in
              </Link>
            )}
          </nav>
        </div>
      </header>

      {/* Main Page Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-app-border bg-app-card mt-auto">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-muted">
          <span>Simplifier — Clarity without losing meaning.</span>
          <div className="flex items-center gap-4">
            <Link to="/workspace" className="hover:text-ink-heading transition-colors duration-150">
              Workspace
            </Link>
            <Link to="/history" className="hover:text-ink-heading transition-colors duration-150">
              History
            </Link>
            <Link to="/privacy" className="hover:text-ink-heading transition-colors duration-150">
              Privacy Notice
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
