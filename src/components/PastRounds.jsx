import { useState } from 'react'
import { Link } from 'react-router'
import { useToast } from '../context/ToastContext'
import { usePolling } from '../hooks/usePolling'
import { describeError } from '../services/api'
import { roundService } from '../services/roundService'
import { formatDate } from '../utils/format'

// Use a different key after a round has closed, so that it appears here.
export default function PastRounds({ groupId }) {
  const { data: history, error, update } = usePolling(() => roundService.history(groupId), null)
  const [loading, setLoading] = useState(false)
  const showToast = useToast()

  async function loadMore() {
    setLoading(true)
    try {
      const page = await roundService.history(groupId, history.nextBefore)
      update((current) => ({ rounds: [...current.rounds, ...page.rounds], nextBefore: page.nextBefore }))
    } catch (err) {
      showToast(describeError(err), 'danger')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="card border-0 shadow-sm" aria-labelledby="past-title">
      <div className="card-body">
        <h2 id="past-title" className="h6">
          Past rounds
        </h2>
        {!history && <p className="small text-muted mb-0">{error ? describeError(error) : 'Loading…'}</p>}
        {history?.rounds.length === 0 && <p className="small text-muted mb-0">No past rounds yet.</p>}
        <ul className="list-group list-group-flush">
          {history?.rounds.map((round) => (
            <li key={round.id} className="list-group-item px-0">
              <Link
                className="d-flex justify-content-between gap-3 link-dark text-decoration-none"
                to={`/groups/${groupId}/rounds/${round.id}`}
              >
                <span className="small text-muted text-nowrap">{formatDate(round.date)}</span>
                <span className="small fw-semibold text-end text-break">{round.winner ?? 'No decision today'}</span>
              </Link>
            </li>
          ))}
        </ul>
        {history?.nextBefore && (
          <button type="button" className="btn btn-link btn-sm px-0" onClick={loadMore} disabled={loading}>
            Show more
          </button>
        )}
      </div>
    </section>
  )
}
