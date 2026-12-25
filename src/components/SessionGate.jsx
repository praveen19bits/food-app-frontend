import { useAuth } from '../context/AuthContext'

// Holds back the routes until we know whether the user is logged in, so a
// logged-in user never sees the login page flash up, or is asked for a password
// only because the server could not be reached.
export default function SessionGate({ children }) {
  const { status, retry } = useAuth()

  if (status === 'loading') {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border text-danger" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    )
  }

  if (status === 'unavailable') {
    return (
      <div className="container py-5 text-center" role="alert">
        <h1 className="h4 mb-2">We can&rsquo;t reach Lunch Roulette right now</h1>
        <p className="text-muted">Please try again in a moment.</p>
        <button type="button" className="btn btn-auth-primary" onClick={retry}>
          Try again
        </button>
      </div>
    )
  }

  return children
}
