import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router'
import { AuthProvider, useAuth } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import SessionGate from './components/SessionGate'
import AuthPage from './pages/AuthPage'
import HomePage from './pages/HomePage'

function RootRoute() {
  const { user } = useAuth()

  return user ? <Navigate to="/home" replace /> : <AuthPage />
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <SessionGate>
          <Routes>
            <Route path="/" element={<RootRoute />} />
            <Route
              path="/home"
              element={
                <ProtectedRoute>
                  <HomePage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </SessionGate>
      </Router>
    </AuthProvider>
  )
}

export default App
