import { useState } from 'react'
import { useNow } from '../hooks/useNow'
import { describeError } from '../services/api'
import { roundService } from '../services/roundService'
import { formatTime } from '../utils/format'

const DEFAULT_CLOSING_TIME = '12:15'

export default function StartRoundForm({ group, onStarted }) {
  // If 12:15 has passed in the group's time zone, the owner has to choose a time.
  const [closingTime, setClosingTime] = useState(() =>
    formatTime(Date.now(), group.timeZone) < DEFAULT_CLOSING_TIME ? DEFAULT_CLOSING_TIME : ''
  )
  const now = useNow()
  const [title, setTitle] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await roundService.open(group.id, { closingTime, title })
      await onStarted()
    } catch (err) {
      console.error('Failed to start a round', err)
      setError(describeError(err))
      setSubmitting(false)
    }
  }

  return (
    <form className="card border-0 shadow-sm" onSubmit={handleSubmit} aria-labelledby="start-title">
      <div className="card-body p-4 vstack gap-3">
        <h2 id="start-title" className="h5 mb-0">
          Start today’s round
        </h2>
        {error && (
          <div className="alert alert-danger py-2 mb-0" role="alert">
            {error}
          </div>
        )}
        <div>
          <label className="form-label small fw-semibold" htmlFor="closing-time">
            Voting closes at
          </label>
          <input
            id="closing-time"
            type="time"
            className="form-control"
            required
            value={closingTime}
            onChange={(event) => setClosingTime(event.target.value)}
            aria-describedby="closing-time-zone"
          />
          <div id="closing-time-zone" className="form-text">
            Time zone {group.timeZone}, where it is {formatTime(now, group.timeZone)} now.
          </div>
        </div>
        <div>
          <label className="form-label small fw-semibold" htmlFor="round-title">
            Title <span className="text-muted fw-normal">(optional)</span>
          </label>
          <input
            id="round-title"
            type="text"
            className="form-control"
            placeholder="Friday team lunch"
            maxLength={100}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-auth-primary" disabled={submitting}>
          {submitting ? 'Starting…' : 'Start round'}
        </button>
      </div>
    </form>
  )
}
