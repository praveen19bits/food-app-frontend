import { useState } from 'react'
import { useNavigate } from 'react-router'

export default function JoinGroupForm() {
  const [invite, setInvite] = useState('')
  const navigate = useNavigate()

  function handleSubmit(event) {
    event.preventDefault()
    // Accepts the whole link as well as the code at its end.
    const code = invite.trim().replace(/[/?#]+$/, '').split('/').at(-1)
    navigate(`/invite/${encodeURIComponent(code)}`)
  }

  return (
    <section className="card border-0 shadow-sm" aria-labelledby="join-group-title">
      <form className="card-body p-4" onSubmit={handleSubmit}>
        <h2 id="join-group-title" className="h5 mb-3">
          Join a group
        </h2>
        <label className="form-label small fw-semibold" htmlFor="invite">
          Invite link or code
        </label>
        <div className="d-flex gap-2">
          <input
            id="invite"
            type="text"
            className="form-control"
            autoComplete="off"
            required
            pattern=".*\S.*"
            value={invite}
            onChange={(event) => setInvite(event.target.value)}
          />
          <button type="submit" className="btn btn-outline-maroon">
            Join
          </button>
        </div>
      </form>
    </section>
  )
}
