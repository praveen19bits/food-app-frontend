import { useCallback, useState } from 'react'
import { useToast } from '../context/ToastContext'
import { useNow } from '../hooks/useNow'
import { usePolling } from '../hooks/usePolling'
import { ApiError, describeError } from '../services/api'
import { restaurantService } from '../services/restaurantService'
import { roundService } from '../services/roundService'
import { formatDate, formatTime, formatTimeLeft, plural } from '../utils/format'
import ConfirmDialog from './ConfirmDialog'
import LoadState from './LoadState'
import MenuDialog from './MenuDialog'
import PaymentSection from './PaymentSection'
import PhotoSection from './PhotoSection'
import RestaurantFacts from './RestaurantFacts'
import RoundResult from './RoundResult'

const LIVE_MS = 1000
const RETRY_MS = 5000
const DETAILS_RETRY_MS = 15000

const NO_DETAILS = new Map()

// Asks again every second while the round is open, for the live counts (UC-026).
function untilClosed({ data: round, error }) {
  if (error) return error.status === 404 ? null : RETRY_MS
  return round?.status === 'CLOSED' ? null : LIVE_MS
}

const outcome = (round) => (round.winner ? `Winner: ${round.winner.name}` : 'No decision today')

// The details are loaded apart from the round, so that members can vote even if
// they are slow or not available (UC-011).
function useDetails(roundId) {
  const { data, error } = usePolling(
    async () => {
      const restaurants = await restaurantService.detailsOfRound(roundId)
      return new Map(restaurants.map((restaurant) => [restaurant.id, restaurant]))
    },
    ({ data: loaded }) => (loaded ? null : DETAILS_RETRY_MS)
  )
  return { details: data ?? NO_DETAILS, unavailable: error !== null }
}

function TimeLeft({ round }) {
  const now = useNow()
  const left = new Date(round.closesAt).getTime() - now

  return (
    <span className={`badge rounded-pill ${left < 5 * 60 * 1000 ? 'text-bg-danger' : 'badge-open'}`}>
      {left > 0 ? `${formatTimeLeft(left)} left` : 'Closing…'}
    </span>
  )
}

// One day's round, open or closed. Use a different key for every round. onClosed is called
// once the result is on the screen.
export default function RoundView({ roundId, onClosed }) {
  const { data: round, error, refresh, update } = usePolling(() => roundService.get(roundId), untilClosed)
  const { details, unavailable } = useDetails(roundId)
  const [savingId, setSavingId] = useState(null)
  const [menuOf, setMenuOf] = useState(null)
  const [confirming, setConfirming] = useState(false)
  const showToast = useToast()
  // Whether the winner may be shown. After a tie, the wheel comes first.
  const [revealed, setRevealed] = useState(false)

  const onRevealed = useCallback(() => {
    setRevealed(true)
    onClosed?.()
  }, [onClosed])

  if (!round) return <LoadState error={error} onRetry={refresh} />

  const open = round.status === 'OPEN'
  const votes = round.options.reduce((sum, option) => sum + option.votes, 0)
  const myVote = round.options.find((option) => option.restaurantId === round.myVote)

  async function vote(option) {
    setSavingId(option.restaurantId)
    try {
      const saved = await roundService.vote(round.id, option.restaurantId)
      const changed = round.myVote !== null && round.myVote !== saved.restaurantId
      update((current) => ({ ...current, myVote: saved.restaurantId }))
      showToast(changed ? `Your vote changed to ${saved.name}` : `Vote counted: ${saved.name}`)
    } catch (err) {
      console.error('Failed to vote', err)
      showToast(describeError(err), 'danger')
      // The round has closed in the meantime.
      if (err instanceof ApiError && err.status === 409) refresh()
    } finally {
      setSavingId(null)
    }
  }

  async function closeNow() {
    const closed = await roundService.close(round.id)
    update(() => closed)
    setConfirming(false)
    // After a tie, the wheel tells who won.
    showToast(`Round closed. ${closed.tied.length > 1 ? 'It’s a tie!' : outcome(closed)}`)
  }

  return (
    <div className="vstack gap-4">
      <div>
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
          <h2 className="h4 mb-0">{round.title ?? (open ? 'Where do we eat today?' : 'Lunch round')}</h2>
          {open && <TimeLeft round={round} />}
        </div>
        <p className="text-muted mb-0">
          {formatDate(round.date)}
          {open && ` · Voting closes at ${formatTime(round.closesAt, round.timeZone)}`}
        </p>
      </div>

      {error && open && (
        <div className="alert alert-warning py-2 mb-0" role="status">
          We can’t reach the server, so these counts may be out of date. Trying again…
        </div>
      )}

      {!open && <RoundResult round={round} onRevealed={onRevealed} />}

      {open && myVote && (
        <p className="your-vote mb-0" role="status">
          <i className="bi bi-check-circle-fill" aria-hidden="true"></i> Your vote:{' '}
          <strong>{myVote.name}</strong>
          <span className="text-muted small"> – you can change it until voting closes</span>
        </p>
      )}

      <ul className="list-unstyled vstack gap-3 mb-0">
        {round.options.map((option) => {
          const mine = option.restaurantId === round.myVote
          const won = revealed && option.restaurantId === round.winner?.restaurantId
          return (
            <li key={option.restaurantId} className={`option-card ${mine && open ? 'option-card-mine' : ''}`}>
              <div className="d-flex align-items-start justify-content-between gap-3">
                <div className="min-width-0">
                  <h3 className="h6 mb-1 text-break">
                    {option.name}
                    {won && <i className="bi bi-trophy-fill text-warning ms-2" aria-label="Winner"></i>}
                  </h3>
                  <RestaurantFacts details={details.get(option.restaurantId)} unavailable={unavailable} />
                </div>
                <span className="fw-semibold text-nowrap">{plural(option.votes, 'vote')}</span>
              </div>
              <div className="vote-bar" aria-hidden="true">
                <div style={{ width: `${votes ? (100 * option.votes) / votes : 0}%` }}></div>
              </div>
              <div className="d-flex align-items-center gap-2">
                {open && (
                  <button
                    type="button"
                    className={`btn btn-sm ${mine ? 'btn-auth-primary' : 'btn-outline-maroon'}`}
                    aria-pressed={mine}
                    aria-label={`Vote for ${option.name}`}
                    disabled={savingId !== null}
                    onClick={() => vote(option)}
                  >
                    {savingId === option.restaurantId ? 'Saving…' : mine ? 'Your vote' : 'Vote'}
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-sm btn-link link-secondary"
                  aria-label={`Menu of ${option.name}`}
                  onClick={() => setMenuOf(option)}
                >
                  Menu
                </button>
                {!open && mine && <span className="small text-muted ms-auto">Your vote</span>}
              </div>
            </li>
          )
        })}
      </ul>

      <div className="d-flex align-items-center justify-content-between">
        <span className="text-muted small">
          {plural(votes, 'vote')}{open ? ' so far' : ''}. Votes are anonymous.
        </span>
        {open && round.owner && (
          <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setConfirming(true)}>
            Close now
          </button>
        )}
      </div>

      {revealed && round.winner && <PaymentSection roundId={round.id} />}
      {revealed && <PhotoSection roundId={round.id} />}

      {menuOf && (
        <MenuDialog
          name={menuOf.name}
          details={details.get(menuOf.restaurantId)}
          unavailable={unavailable}
          onClose={() => setMenuOf(null)}
        />
      )}
      {confirming && (
        <ConfirmDialog
          title="Close the round now?"
          confirmLabel="Close round"
          cancelLabel="Keep it open"
          onConfirm={closeNow}
          onClose={() => setConfirming(false)}
        >
          {votes === 0
            ? 'Nobody has voted yet, so there will be no decision today.'
            : `${plural(votes, 'vote')} will be counted. Nobody can vote afterwards, and there is only one round a day.`}
        </ConfirmDialog>
      )}
    </div>
  )
}
