import { shortTime } from '../utils/format'

function openToday({ openingHours, openToday: slots }) {
  if (slots.length > 0) {
    return `Open today ${slots.map((slot) => `${shortTime(slot.opensAt)}–${shortTime(slot.closesAt)}`).join(', ')}`
  }
  return openingHours.length > 0 ? 'Closed today' : null
}

// Cuisine, rating and today's hours (UC-010). While they can't be loaded, a placeholder
// takes their place and everything else keeps working (UC-011).
export default function RestaurantFacts({ details, unavailable }) {
  if (!details) {
    return (
      <p className="small text-muted mb-0">
        {unavailable ? 'Details not available right now' : 'Loading details…'}
      </p>
    )
  }

  const hours = openToday(details)
  return (
    <p className="small text-secondary mb-0 d-flex flex-wrap column-gap-3">
      {details.cuisine && <span>{details.cuisine}</span>}
      {details.rating !== null && (
        <span>
          <i className="bi bi-star-fill text-warning" aria-hidden="true"></i>{' '}
          <span className="visually-hidden">Rating </span>
          {details.rating.toFixed(1)}
        </span>
      )}
      {hours && <span>{hours}</span>}
      {!details.cuisine && details.rating === null && !hours && <span>No details yet</span>}
    </p>
  )
}
