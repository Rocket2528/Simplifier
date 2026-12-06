import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SimplifierProvider } from './context/SimplifierContext';
import { WorkspaceScreen } from './screens/WorkspaceScreen';
import { ReviewScreen } from './screens/ReviewScreen';
import { ResultScreen } from './screens/ResultScreen';
import { EmailCheckScreen } from './screens/EmailCheckScreen';
import { LoginScreen } from './screens/LoginScreen';
import { SignupScreen } from './screens/SignupScreen';
import { PrivacyScreen } from './screens/PrivacyScreen';
import { DesignSystemGallery } from './AppGallery';
import RequireAuth from './components/RequireAuth';

export function App() {
  return (
    <Router basename={import.meta.env.BASE_URL}>
      <AuthProvider>
        <SimplifierProvider>
          <Routes>
            {/* Email-first authentication landing step */}
            <Route path="/" element={<EmailCheckScreen />} />
            <Route path="/login" element={<LoginScreen />} />
            <Route path="/signup" element={<SignupScreen />} />
            {/* Protected workspace */}
            <Route
              path="/workspace"
              element={
                <RequireAuth>
                  <WorkspaceScreen />
                </RequireAuth>
              }
            />
            <Route path="/review" element={<ReviewScreen />} />
            <Route path="/result" element={<ResultScreen />} />
            <Route path="/privacy" element={<PrivacyScreen />} />
            <Route path="/gallery" element={<DesignSystemGallery />} />
            {/* Fallback redirects to login */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </SimplifierProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
