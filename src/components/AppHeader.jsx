import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext'
import NotificationBell from './NotificationBell'

function initials(name) {
  const words = name.trim().split(/\s+/)
  const letters = words.length > 1 ? [words[0], words.at(-1)] : words
  return letters.map((word) => Array.from(word)[0]).join('').toUpperCase()
}

export default function AppHeader() {
  const { user, logout } = useAuth()
  const [loggingOut, setLoggingOut] = useState(false)
  const [failed, setFailed] = useState(false)

  async function handleLogout() {
    setFailed(false)
    setLoggingOut(true)
    try {
      // On success ProtectedRoute opens the login page and this header is gone.
      await logout()
    } catch (err) {
      console.error('Failed to log out', err)
      setFailed(true)
      setLoggingOut(false)
    }
  }

  return (
    <header className="app-header sticky-top">
      <div className="app-header-inner d-flex align-items-center justify-content-between">
        <Link to="/home" className="app-header-brand d-flex align-items-center gap-2">
          <i className="bi bi-egg-fried fs-4" aria-hidden="true"></i>
          <span>Lunch Roulette</span>
        </Link>
        <div className="d-flex align-items-center gap-2 gap-sm-3">
          <NotificationBell />
          <div className="app-avatar" role="img" aria-label={`Logged in as ${user.name}`} title={user.name}>
            {initials(user.name)}
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? 'Logging out…' : 'Log out'}
          </button>
        </div>
      </div>
      {failed && (
        <div className="alert alert-danger rounded-0 mb-0 py-2 text-center" role="alert">
          We couldn&rsquo;t log you out. You may still be logged in, so please try again.
        </div>
      )}
    </header>
  )
}
