import { useState } from 'react'
import { useNavigate } from 'react-router'
import { describeError } from '../services/api'
import { groupService } from '../services/groupService'

// The group's closing time will be in this zone (BR-03), so the form shows it.
const browserTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone

export default function CreateGroupForm() {
  const [name, setName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  async function handleSubmit(event) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const group = await groupService.create({ name, timeZone: browserTimeZone })
      navigate(`/groups/${group.id}`)
    } catch (err) {
      console.error('Failed to create group', err)
      setError(describeError(err))
      setSubmitting(false)
    }
  }

  return (
    <section className="card border-0 shadow-sm text-start" aria-labelledby="create-group-title">
      <div className="card-body p-4">
        <h2 id="create-group-title" className="h5 mb-1">
          Create a group
        </h2>
        <p className="text-muted small">You&rsquo;ll be its owner and choose its restaurants.</p>

        {error && (
          <div className="alert alert-danger py-2" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="vstack gap-3">
          <div>
            <label className="form-label small fw-semibold" htmlFor="group-name">
              Group name
            </label>
            <input
              id="group-name"
              type="text"
              className="form-control"
              placeholder="Team 42"
              maxLength={100}
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-describedby="group-time-zone"
            />
            <div id="group-time-zone" className="form-text">
              Times will be in your time zone, {browserTimeZone}.
            </div>
          </div>
          <button type="submit" className="btn btn-auth-primary" disabled={submitting}>
            {submitting ? 'Creating group…' : 'Create group'}
          </button>
        </form>
      </div>
    </section>
  )
}
