import { useCallback, useEffect, useState } from 'react'
import { formatTime, todayIn } from '../utils/format'
import Wheel from './Wheel'

const DAY_MS = 24 * 60 * 60 * 1000
const spunKey = (roundId) => `lunch-roulette-spun-${roundId}`

function wheelIsDue(round) {
  if (round.tied.length < 2 || Date.now() - new Date(round.closedAt) > DAY_MS) return false
  try {
    return localStorage.getItem(spunKey(round.id)) === null
  } catch {
    // Without storage, better no wheel than one on every visit.
    return false
  }
}

// The outcome of a closed round. After a tie, each member first sees the wheel, once.
// Calls onRevealed when the winner is on the screen.
export default function RoundResult({ round, onRevealed }) {
  const [spinning, setSpinning] = useState(() => wheelIsDue(round))
  const names = round.options.filter((option) => round.tied.includes(option.restaurantId))

  const isToday = round.date === todayIn(round.timeZone)

  const finish = useCallback(() => {
    localStorage.setItem(spunKey(round.id), '1')
    setSpinning(false)
  }, [round.id])

  useEffect(() => {
    if (!spinning) onRevealed()
  }, [spinning, onRevealed])

  if (spinning) {
    return (
      <section className="result-card text-center">
        <p className="mb-1">Voting closed at {formatTime(round.closedAt, round.timeZone)}</p>
        <h2 className="h4 mb-3">It’s a tie! The wheel decides…</h2>
        <Wheel
          names={names.map((option) => option.name)}
          winnerIndex={names.findIndex((option) => option.restaurantId === round.winner.restaurantId)}
          onDone={finish}
        />
        <button type="button" className="btn btn-link text-white mt-2" onClick={finish}>
          Skip
        </button>
      </section>
    )
  }

  return (
    <section className="result-card text-center" aria-live="polite">
      <p className="mb-1">Voting closed at {formatTime(round.closedAt, round.timeZone)}</p>
      <h2 className="display-6 mb-1">
        {round.winner ? `${isToday ? 'Today’s lunch' : 'Lunch'}: ${round.winner.name}` : 'No decision today'}
      </h2>
      {!round.winner && <p className="mb-0">Nobody voted in this round.</p>}
      {names.length > 1 && (
        <p className="mb-0">The wheel chose between {names.map((option) => option.name).join(' and ')}.</p>
      )}
    </section>
  )
}
