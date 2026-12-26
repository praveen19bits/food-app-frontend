import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router'
import InvitePanel from '../components/InvitePanel'
import LoadState from '../components/LoadState'
import Page from '../components/Page'
import PastRounds from '../components/PastRounds'
import RoundView from '../components/RoundView'
import StartRoundForm from '../components/StartRoundForm'
import { usePolling } from '../hooks/usePolling'
import { groupService } from '../services/groupService'
import { restaurantService } from '../services/restaurantService'

const REFRESH_MS = 10000

function RestaurantsPanel({ groupId, owner, restaurants }) {
  return (
    <section className="card border-0 shadow-sm" aria-labelledby="restaurants-title">
      <div className="card-body">
        <h2 id="restaurants-title" className="h6">
          Restaurants
        </h2>
        {restaurants?.length === 0 && <p className="small text-muted">The list is empty.</p>}
        <ul className="list-unstyled small mb-2">
          {restaurants?.map((restaurant) => (
            <li key={restaurant.id} className="text-break">
              {restaurant.name}
            </li>
          ))}
        </ul>
        <Link className="small" to={`/groups/${groupId}/restaurants`}>
          {owner ? 'Manage restaurants' : 'See details and menus'}
        </Link>
      </div>
    </section>
  )
}

function NoRound({ group, restaurants, onStarted }) {
  if (!group.owner) {
    return (
      <div className="empty-state">
        <h2 className="h5">No round today yet</h2>
        <p className="text-muted mb-0">As soon as the owner starts one, you can vote here.</p>
      </div>
    )
  }
  if (restaurants?.length === 0) {
    return (
      <div className="empty-state">
        <h2 className="h5">First, add some restaurants</h2>
        <p className="text-muted">Your group votes on the restaurants in your list.</p>
        <Link className="btn btn-auth-primary" to={`/groups/${group.id}/restaurants`}>
          Add restaurants
        </Link>
      </div>
    )
  }
  return <StartRoundForm group={group} onStarted={onStarted} />
}

function Group({ groupId }) {
  const { data: group, error, refresh } = usePolling(() => groupService.get(groupId), REFRESH_MS)
  const { data: restaurants } = usePolling(() => restaurantService.list(groupId), REFRESH_MS)
  const [closedRounds, setClosedRounds] = useState(0)
  const onClosed = useCallback(() => setClosedRounds((count) => count + 1), [])

  if (!group) return <LoadState error={error} onRetry={refresh} />

  return (
    <>
      <Link className="small link-secondary" to="/home">
        My groups
      </Link>
      <h1 className="h3 mb-4 text-break">{group.name}</h1>
      <div className="row g-4">
        <div className="col-lg-8">
          {group.todaysRound ? (
            <RoundView key={group.todaysRound.id} roundId={group.todaysRound.id} onClosed={onClosed} />
          ) : (
            <NoRound group={group} restaurants={restaurants} onStarted={refresh} />
          )}
        </div>
        <div className="col-lg-4 vstack gap-4">
          {group.owner && <InvitePanel groupId={group.id} />}
          <RestaurantsPanel groupId={group.id} owner={group.owner} restaurants={restaurants} />
          <PastRounds key={closedRounds} groupId={group.id} />
        </div>
      </div>
    </>
  )
}

export default function GroupPage() {
  const { groupId } = useParams()

  return (
    <Page>
      <Group key={groupId} groupId={groupId} />
    </Page>
  )
}
