import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SimplifierProvider } from './context/SimplifierContext';
import { WorkspaceScreen } from './screens/WorkspaceScreen';
import { ReviewScreen } from './screens/ReviewScreen';
import { ResultScreen } from './screens/ResultScreen';
import { LoginScreen } from './screens/LoginScreen';
import { SignupScreen } from './screens/SignupScreen';
import { PrivacyScreen } from './screens/PrivacyScreen';
import { DesignSystemGallery } from './AppGallery';

export function App() {
  return (
    <Router>
      <AuthProvider>
        <SimplifierProvider>
          <Routes>
            <Route path="/" element={<WorkspaceScreen />} />
            <Route path="/review" element={<ReviewScreen />} />
            <Route path="/result" element={<ResultScreen />} />
            <Route path="/login" element={<LoginScreen />} />
            <Route path="/signup" element={<SignupScreen />} />
            <Route path="/privacy" element={<PrivacyScreen />} />
            <Route path="/gallery" element={<DesignSystemGallery />} />
            <Route path="*" element={<WorkspaceScreen />} />
          </Routes>
        </SimplifierProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
