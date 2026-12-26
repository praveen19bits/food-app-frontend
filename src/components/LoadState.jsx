import { Link } from 'react-router'
import { describeError } from '../services/api'

// Shown instead of a page's content until that has loaded.
export default function LoadState({ error, onRetry }) {
  if (!error) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border text-danger" role="status">
          <span className="visually-hidden">Loading…</span>
        </div>
      </div>
    )
  }

  // The server doesn't tell a group that doesn't exist from one the user isn't in.
  const hidden = error.status === 404
  return (
    <div className="text-center py-5" role="alert">
      <h1 className="h4 mb-2">{hidden ? 'There’s nothing here for you' : 'This didn’t load'}</h1>
      <p className="text-muted">
        {hidden
          ? 'It doesn’t exist, or you’re not a member of its group. Ask the owner for an invite link.'
          : describeError(error)}
      </p>
      {hidden ? (
        <Link className="btn btn-auth-primary" to="/home">
          My groups
        </Link>
      ) : (
        <button type="button" className="btn btn-auth-primary" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
}
