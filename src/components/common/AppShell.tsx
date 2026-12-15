import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { SimplifierLayersIcon } from '../auth/BrandPanel';
import { History, LogOut, Shield, Sparkles, User } from 'lucide-react';

export interface AppShellProps {
  children: React.ReactNode;
}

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
    return `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors duration-150 ${
      active
        ? 'bg-brand-yellow text-brand-ink font-semibold'
        : 'text-ink-heading hover:bg-brand-pale'
    }`;
  };

  const mobileNavClass = (path: string) => {
    const active = location.pathname === path;
    return `flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors duration-150 ${
      active
        ? 'bg-brand-yellow text-brand-ink font-semibold'
        : 'text-ink-muted hover:text-ink-heading'
    }`;
  };

  return (
    <div className="min-h-screen bg-app-bg text-ink-heading font-sans flex flex-col pb-16 sm:pb-0">
      {/* Top Navbar */}
      <header className="bg-app-card border-b border-app-border sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            to={isSignedIn ? '/workspace' : '/'}
            className="inline-flex items-center gap-2.5 text-ink-heading font-semibold text-base tracking-tight flex-shrink-0"
          >
            <span className="w-7 h-7 rounded-lg bg-[var(--brand-ink)] text-[var(--brand-yellow)] flex items-center justify-center">
              <SimplifierLayersIcon className="w-4 h-4" />
            </span>
            <span>Simplifier</span>
          </Link>

          <nav aria-label="Main navigation" className="hidden sm:flex items-center gap-1.5">
            <Link to="/workspace" className={navLinkClass('/workspace')}>
              <Sparkles size={15} />
              <span>Simplify</span>
            </Link>
            <Link to="/history" className={navLinkClass('/history')}>
              <History size={15} />
              <span>History</span>
            </Link>
            <Link to="/privacy" className={navLinkClass('/privacy')}>
              <Shield size={15} />
              <span>Privacy</span>
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            {isSignedIn ? (
              <div className="flex items-center gap-2">
                <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-ink-muted max-w-[160px] truncate px-2.5 py-1 rounded-full bg-app-bg border border-app-border">
                  <User size={13} />
                  <span className="truncate">{user?.email}</span>
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-ink-heading border border-app-border hover:bg-brand-pale transition-colors duration-150"
                  aria-label="Log out"
                >
                  <LogOut size={15} />
                  <span>Account</span>
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                className="inline-flex items-center px-3.5 py-1.5 rounded-lg text-sm font-semibold bg-action-bg text-action-text transition-colors duration-150"
              >
                Log in
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Page Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {children}
      </main>

      {/* Desktop Footer */}
      <footer className="border-t border-app-border bg-app-card mt-auto">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-muted">
          <span>Simplifier — Say it plainly.</span>
          <div className="flex items-center gap-4">
            <Link to="/workspace" className="hover:text-ink-heading underline">
              Workspace
            </Link>
            <Link to="/history" className="hover:text-ink-heading underline">
              History
            </Link>
            <Link to="/privacy" className="hover:text-ink-heading underline">
              Privacy
            </Link>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Mobile navigation"
        className="sm:hidden fixed bottom-0 left-0 right-0 z-30 bg-app-card border-t border-app-border px-4 py-2"
      >
        <div className="flex items-center justify-around">
          <Link to="/workspace" className={mobileNavClass('/workspace')}>
            <Sparkles size={16} />
            <span>Simplify</span>
          </Link>
          <Link to="/history" className={mobileNavClass('/history')}>
            <History size={16} />
            <span>History</span>
          </Link>
          <Link to="/privacy" className={mobileNavClass('/privacy')}>
            <Shield size={16} />
            <span>Privacy</span>
          </Link>
        </div>
      </nav>
    </div>
  );
};
