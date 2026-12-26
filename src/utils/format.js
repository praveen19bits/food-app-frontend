// All times of a group are shown in the group's time zone (BR-03), wherever the member is.

export function formatTime(instant, timeZone) {
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone }).format(
    new Date(instant)
  )
}

// A date without a time, such as 2026-12-26, is the same day everywhere.
export function formatDate(date) {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(new Date(`${date}T00:00:00Z`))
}

// Today's date in that time zone, as the server writes dates: 2026-12-26
export function todayIn(timeZone) {
  return new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone
  }).format(new Date())
}

export function formatTimeLeft(milliseconds) {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000))
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  if (hours > 0) return `${hours} h ${minutes} min`
  if (minutes >= 10) return `${minutes} min`
  return `${minutes}:${String(seconds % 60).padStart(2, '0')} min`
}

export function formatMoney(amount, currency) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(amount)
}

export const plural = (count, noun) => `${count} ${noun}${count === 1 ? '' : 's'}`

// "09:00:00" as sent by the server
export const shortTime = (time) => time.slice(0, 5)
