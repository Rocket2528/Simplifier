import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SimplifierProvider } from './context/SimplifierContext';
import { ToastProvider } from './context/ToastContext';
import { WorkspaceScreen } from './screens/WorkspaceScreen';
import { ReviewScreen } from './screens/ReviewScreen';
import { ResultScreen } from './screens/ResultScreen';
import { HistoryScreen } from './screens/SessionsScreen';
import { EmailCheckScreen } from './screens/EmailCheckScreen';
import { LoginScreen } from './screens/LoginScreen';
import { SignupScreen } from './screens/SignupScreen';
import { ResetPasswordScreen } from './screens/ResetPasswordScreen';
import { PrivacyScreen } from './screens/PrivacyScreen';
import { DesignSystemGallery } from './AppGallery';
import RequireAuth from './components/RequireAuth';

function HomeRoute() {
  const { user, isAnonymous, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-app-bg flex items-center justify-center">
        <div
          className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"
          aria-label="Loading session"
        />
      </div>
    );
  }

  if (user && !isAnonymous) {
    return <WorkspaceScreen />;
  }

  return <EmailCheckScreen />;
}

export function App() {
  return (
    <Router basename={import.meta.env.BASE_URL}>
      <ToastProvider>
        <AuthProvider>
          <SimplifierProvider>
            <Routes>
              {/* Default landing: EmailCheckScreen when logged out, WorkspaceScreen when logged in */}
              <Route path="/" element={<HomeRoute />} />
              <Route path="/auth" element={<EmailCheckScreen />} />
              <Route path="/login" element={<LoginScreen />} />
              <Route path="/signup" element={<SignupScreen />} />
              <Route path="/reset-password" element={<ResetPasswordScreen />} />

              {/* Protected application routes */}
              <Route
                path="/workspace"
                element={
                  <RequireAuth>
                    <WorkspaceScreen />
                  </RequireAuth>
                }
              />
              <Route
                path="/history"
                element={
                  <RequireAuth>
                    <HistoryScreen />
                  </RequireAuth>
                }
              />
              <Route
                path="/review"
                element={
                  <RequireAuth>
                    <ReviewScreen />
                  </RequireAuth>
                }
              />
              <Route
                path="/result"
                element={
                  <RequireAuth>
                    <ResultScreen />
                  </RequireAuth>
                }
              />

              {/* Public informational & gallery routes */}
              <Route path="/privacy" element={<PrivacyScreen />} />
              <Route path="/gallery" element={<DesignSystemGallery />} />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </SimplifierProvider>
        </AuthProvider>
      </ToastProvider>
    </Router>
  );
}

export default App;
