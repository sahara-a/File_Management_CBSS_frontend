import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
// ADD
import AppLayout from './layouts/AppLayout'

// Pages
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import FileBrowser from './pages/FileBrowser'
import AdminPanel from './pages/AdminPanel'
import AuditLogs from './pages/AuditLogs'
import NotFound from './pages/NotFound'
import TwoFactorSetup from './pages/2fasetup'

/**
 * Main App Component
 * 
 * Sets up routing and provides authentication context to the entire app.
 */
function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/2fa-setup" element={<TwoFactorSetup />} />

          {/* Protected Routes (with layout) */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <Dashboard />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/files"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <FileBrowser />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/files/:folderId"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <FileBrowser />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          
          {/* Admin Only Routes */}
          <Route 
            path="/admin/users" 
            element={
              <ProtectedRoute requireAdmin>
                <AdminPanel />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/audit" 
            element={
              <ProtectedRoute requireAdmin>
                <AuditLogs />
              </ProtectedRoute>
            } 
          />

          {/* 404 */}
          <Route path="/404" element={<NotFound />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App
