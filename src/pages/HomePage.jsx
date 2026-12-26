import { Link } from 'react-router'
import CreateGroupForm from '../components/CreateGroupForm'
import JoinGroupForm from '../components/JoinGroupForm'
import LoadState from '../components/LoadState'
import Page from '../components/Page'
import { useNow } from '../hooks/useNow'
import { usePolling } from '../hooks/usePolling'
import { groupService } from '../services/groupService'
import { formatTime, formatTimeLeft } from '../utils/format'

const REFRESH_MS = 15000

function GroupCard({ group, now }) {
  const round = group.openRound
  const left = round ? new Date(round.closesAt).getTime() - now : 0

  return (
    <Link to={`/groups/${group.id}`} className="group-card">
      <div className="min-width-0">
        <h2 className="h6 mb-1 text-break">
          {group.name}
          {group.owner && <span className="badge text-bg-light ms-2">Owner</span>}
        </h2>
        <p className="small text-muted mb-0">
          {left > 0
            ? `${formatTimeLeft(left)} left · closes at ${formatTime(round.closesAt, group.timeZone)}`
            : 'No open round'}
        </p>
      </div>
      {left > 0 && <span className="badge rounded-pill badge-open">Voting open</span>}
      <i className="bi bi-chevron-right text-muted" aria-hidden="true"></i>
    </Link>
  )
}

export default function HomePage() {
  const { data: groups, error, refresh } = usePolling(groupService.list, REFRESH_MS)
  const now = useNow()

  return (
    <Page>
      <div className="row g-4">
        <div className="col-lg-7">
          <h1 className="h3 mb-3">My groups</h1>
          {!groups && <LoadState error={error} onRetry={refresh} />}
          {groups?.length === 0 && (
            <p className="text-muted">
              You’re not in a group yet. Create one, or ask a colleague for an invite link.
            </p>
          )}
          <div className="vstack gap-2">
            {groups?.map((group) => (
              <GroupCard key={group.id} group={group} now={now} />
            ))}
          </div>
        </div>
        <div className="col-lg-5 vstack gap-4">
          <JoinGroupForm />
          <CreateGroupForm />
        </div>
      </div>
    </Page>
  )
}
