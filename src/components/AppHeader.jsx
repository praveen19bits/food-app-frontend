import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext'

function initials(name) {
  const words = name.trim().split(/\s+/)
  const letters = words.length > 1 ? [words[0], words.at(-1)] : words
  return letters.map((word) => Array.from(word)[0]).join('').toUpperCase()
}

export default function AppHeader() {
  const { user } = useAuth()

  return (
    <header className="app-header sticky-top">
      <div className="app-header-inner d-flex align-items-center justify-content-between">
        <Link to="/home" className="app-header-brand d-flex align-items-center gap-2">
          <i className="bi bi-egg-fried fs-4" aria-hidden="true"></i>
          <span>Lunch Roulette</span>
        </Link>
        <div className="app-avatar" role="img" aria-label={`Logged in as ${user.name}`} title={user.name}>
          {initials(user.name)}
        </div>
      </div>
    </header>
  )
}
