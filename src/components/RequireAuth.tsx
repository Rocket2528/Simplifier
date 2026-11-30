import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, isAnonymous } = useAuth();
  const location = useLocation();

  // Allow access only if a logged‑in (non‑anonymous) user exists
  if (user && !isAnonymous) {
    return <>{children}</>;
  }

  // Redirect to login, preserving attempted location
  return <Navigate to="/login" state={{ from: location }} replace />;
}
