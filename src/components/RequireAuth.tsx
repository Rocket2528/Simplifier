import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, isAnonymous, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-app-bg flex items-center justify-center">
        <div
          className="w-8 h-8 border-2 border-brand-yellow border-t-brand-ink rounded-full animate-spin"
          aria-label="Loading session"
        />
      </div>
    );
  }

  // Allow access only if a logged-in (non-anonymous) user exists
  if (user && !isAnonymous) {
    return <>{children}</>;
  }

  // Redirect to login, preserving attempted location
  return <Navigate to="/login" state={{ from: location }} replace />;
}
