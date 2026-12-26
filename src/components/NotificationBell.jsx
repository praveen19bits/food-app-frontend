import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { usePolling } from '../hooks/usePolling'
import { notificationService } from '../services/notificationService'

const REFRESH_MS = 30000

function readSeen(key) {
  try {
    return new Set(JSON.parse(localStorage.getItem(key)) ?? [])
  } catch {
    return new Set()
  }
}

// The results of the last week (UC-030). Which ones were seen is known per browser only.
export default function NotificationBell() {
  const { user } = useAuth()
  const seenKey = `lunch-roulette-seen-${user.email}`
  const { data: notifications = [], error } = usePolling(notificationService.list, REFRESH_MS)
  const [seen, setSeen] = useState(() => readSeen(seenKey))
  const [open, setOpen] = useState(false)
  const unseen = notifications.filter((notification) => !seen.has(notification.roundId)).length

  function toggle() {
    if (!open) {
      const all = notifications.map((notification) => notification.roundId)
      setSeen(new Set(all))
      try {
        localStorage.setItem(seenKey, JSON.stringify(all))
      } catch {
        // They will count as new again after a reload.
      }
    }
    setOpen(!open)
  }

  return (
    <div
      className="position-relative"
      onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setOpen(false)}
    >
      <button
        type="button"
        className="btn btn-sm position-relative"
        aria-label={unseen > 0 ? `Notifications, ${unseen} new` : 'Notifications'}
        aria-expanded={open}
        onClick={toggle}
      >
        <i className="bi bi-bell fs-5" aria-hidden="true"></i>
        {unseen > 0 && <span className="bell-badge">{unseen}</span>}
      </button>
      {open && (
        // Focusable, so that a click inside doesn't count as leaving.
        <div className="bell-panel" tabIndex={-1}>
          <h2 className="h6 px-3 pt-3">Notifications</h2>
          {notifications.length === 0 && (
            <p className="small text-muted px-3">
              {error ? 'Notifications are not available right now.' : 'Nothing in the last week.'}
            </p>
          )}
          {notifications.map((notification) => (
            <Link
              key={notification.roundId}
              className="bell-item"
              to={`/groups/${notification.groupId}/rounds/${notification.roundId}`}
              onClick={() => setOpen(false)}
            >
              <span className="fw-semibold">{notification.message}</span>
              <span className="small text-muted">
                {notification.groupName} · {new Date(notification.closedAt).toLocaleDateString()}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
