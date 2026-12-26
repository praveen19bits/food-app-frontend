import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import ProtectedRoute from './components/ProtectedRoute'
import SessionGate from './components/SessionGate'
import AuthPage from './pages/AuthPage'
import GroupPage from './pages/GroupPage'
import HomePage from './pages/HomePage'
import InvitePage from './pages/InvitePage'
import RestaurantsPage from './pages/RestaurantsPage'
import RoundPage from './pages/RoundPage'

function RootRoute() {
  const { user } = useAuth()
  const { state } = useLocation()

  return user ? <Navigate to={state?.from ?? '/home'} replace /> : <AuthPage />
}

const PROTECTED_PAGES = [
  { path: '/home', page: <HomePage /> },
  { path: '/invite/:code', page: <InvitePage /> },
  { path: '/groups/:groupId', page: <GroupPage /> },
  { path: '/groups/:groupId/restaurants', page: <RestaurantsPage /> },
  { path: '/groups/:groupId/rounds/:roundId', page: <RoundPage /> }
]

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Router>
          <SessionGate>
            <Routes>
              <Route path="/" element={<RootRoute />} />
              {PROTECTED_PAGES.map(({ path, page }) => (
                <Route key={path} path={path} element={<ProtectedRoute>{page}</ProtectedRoute>} />
              ))}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </SessionGate>
        </Router>
      </ToastProvider>
    </AuthProvider>
  )
}

export default App
