import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext'

// Sends users who aren't logged in to the login page, which brings them back here. An
// invite link therefore also works for someone who first has to sign up (UC-005).
export default function ProtectedRoute({ children }) {
  const { user, userLoggedOut } = useAuth()
  const { pathname } = useLocation()

  if (user) return children
  // After a logout, someone else may log in next.
  return <Navigate to="/" replace state={userLoggedOut ? null : { from: pathname }} />
}
