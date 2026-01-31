import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { MainLayout } from './components/layout/MainLayout';
import { LoginScreen } from './screens/LoginScreen';
import { DashboardScreen } from './screens/DashboardScreen';
import { CustomersScreen } from './screens/CustomersScreen';
import { MessagesScreen } from './screens/MessagesScreen';
import { TemplatesScreen } from './screens/TemplatesScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { useAuthStore } from './stores/authStore';

/**
 * Main App Component with Routing
 */
function App() {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);

  return (
    <HashRouter>
      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={
            isAuthenticated ? <Navigate to="/" replace /> : <LoginScreen />
          }
        />

        {/* Protected Routes */}
        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<DashboardScreen />} />
          <Route path="/customers" element={<CustomersScreen />} />
          <Route path="/messages" element={<MessagesScreen />} />
          
          {/* Owner Only Routes */}
          <Route
            path="/templates"
            element={
              <ProtectedRoute requireOwner>
                <TemplatesScreen />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute requireOwner>
                <SettingsScreen />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* Catch All */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}

export default App;
