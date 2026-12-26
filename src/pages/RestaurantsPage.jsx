import { useState } from 'react'
import { Link, useParams } from 'react-router'
import ConfirmDialog from '../components/ConfirmDialog'
import LoadState from '../components/LoadState'
import MenuDialog from '../components/MenuDialog'
import Page from '../components/Page'
import RestaurantFacts from '../components/RestaurantFacts'
import RestaurantForm from '../components/RestaurantForm'
import { useToast } from '../context/ToastContext'
import { usePolling } from '../hooks/usePolling'
import { groupService } from '../services/groupService'
import { restaurantService } from '../services/restaurantService'

const REFRESH_MS = 15000

function Restaurants({ groupId }) {
  const { data: group, error, refresh } = usePolling(() => groupService.get(groupId), null)
  const names = usePolling(() => restaurantService.list(groupId), REFRESH_MS)
  const details = usePolling(() => restaurantService.details(groupId), REFRESH_MS)
  // { type: 'edit' | 'remove' | 'menu', restaurant }. An edit without a restaurant adds one.
  const [dialog, setDialog] = useState(null)
  const showToast = useToast()
  const close = () => setDialog(null)

  if (!group || !names.data) {
    return (
      <LoadState
        error={error ?? names.error}
        onRetry={() => {
          refresh()
          names.refresh()
        }}
      />
    )
  }

  const detailsById = new Map((details.data ?? []).map((restaurant) => [restaurant.id, restaurant]))
  const unavailable = details.error !== null

  async function finish(message) {
    await Promise.all([names.refresh(), details.refresh()])
    close()
    showToast(message)
  }

  async function save(restaurant) {
    if (dialog.restaurant) {
      await restaurantService.update(groupId, dialog.restaurant.id, restaurant)
    } else {
      await restaurantService.add(groupId, restaurant)
    }
    await finish(`${restaurant.name.trim()} saved`)
  }

  async function remove() {
    await restaurantService.remove(groupId, dialog.restaurant.id)
    await finish(`${dialog.restaurant.name} removed`)
  }

  return (
    <>
      <Link className="small link-secondary" to={`/groups/${groupId}`}>
        {group.name}
      </Link>
      <div className="d-flex align-items-center justify-content-between mb-2">
        <h1 className="h3 mb-0">Restaurants</h1>
        {group.owner && (
          <button type="button" className="btn btn-auth-primary" onClick={() => setDialog({ type: 'edit' })}>
            Add restaurant
          </button>
        )}
      </div>
      {group.owner && (
        <p className="text-muted">Changes apply from the next round. A round that has started keeps its list.</p>
      )}
      {names.data.length === 0 && <p className="text-muted">The list is empty.</p>}

      <ul className="list-unstyled vstack gap-3">
        {names.data.map(({ id, name }) => {
          const restaurant = detailsById.get(id)
          return (
            <li key={id} className="option-card">
              <h2 className="h6 mb-1 text-break">{name}</h2>
              <RestaurantFacts details={restaurant} unavailable={unavailable} />
              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-sm btn-link link-secondary px-0 me-2"
                  aria-label={`Menu of ${name}`}
                  onClick={() => setDialog({ type: 'menu', restaurant: { id, name } })}
                >
                  Menu
                </button>
                {group.owner && (
                  <>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-maroon"
                      aria-label={`Edit ${name}`}
                      // Saving replaces all details, so they must be there first.
                      disabled={!restaurant}
                      onClick={() => setDialog({ type: 'edit', restaurant })}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      aria-label={`Remove ${name}`}
                      onClick={() => setDialog({ type: 'remove', restaurant: { id, name } })}
                    >
                      Remove
                    </button>
                  </>
                )}
              </div>
            </li>
          )
        })}
      </ul>

      {dialog?.type === 'menu' && (
        <MenuDialog
          name={dialog.restaurant.name}
          details={detailsById.get(dialog.restaurant.id)}
          unavailable={unavailable}
          onClose={close}
        />
      )}
      {dialog?.type === 'edit' && (
        <RestaurantForm restaurant={dialog.restaurant} onSave={save} onClose={close} />
      )}
      {dialog?.type === 'remove' && (
        <ConfirmDialog
          title={`Remove ${dialog.restaurant.name}?`}
          confirmLabel="Remove"
          onConfirm={remove}
          onClose={close}
        >
          It won’t be in future rounds. Past results stay as they are.
        </ConfirmDialog>
      )}
    </>
  )
}

export default function RestaurantsPage() {
  const { groupId } = useParams()

  return (
    <Page>
      <div className="app-narrow">
        <Restaurants key={groupId} groupId={groupId} />
      </div>
    </Page>
  )
}
