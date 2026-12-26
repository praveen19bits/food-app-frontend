import { useState } from 'react'
import { describeError } from '../services/api'
import { shortTime } from '../utils/format'
import Dialog from './Dialog'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const MAX_SLOTS = 21

// Adds a restaurant, or changes the given one. onSave returns a promise.
export default function RestaurantForm({ restaurant, onSave, onClose }) {
  const [name, setName] = useState(restaurant?.name ?? '')
  const [cuisine, setCuisine] = useState(restaurant?.cuisine ?? '')
  const [rating, setRating] = useState(restaurant?.rating ?? '')
  const [menu, setMenu] = useState((restaurant?.menu ?? []).join('\n'))
  const [slots, setSlots] = useState(() =>
    (restaurant?.openingHours ?? []).map((slot) => ({
      dayOfWeek: slot.dayOfWeek,
      opensAt: shortTime(slot.opensAt),
      closesAt: shortTime(slot.closesAt)
    }))
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const changeSlot = (index, change) =>
    setSlots(slots.map((slot, i) => (i === index ? { ...slot, ...change } : slot)))

  function addDays(days) {
    const last = slots.at(-1) ?? { opensAt: '11:00', closesAt: '22:00' }
    setSlots([...slots, ...days.map((dayOfWeek) => ({ ...last, dayOfWeek }))])
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      await onSave({
        name,
        cuisine: cuisine.trim() || null,
        rating: rating === '' ? null : Number(rating),
        openingHours: slots,
        menu: menu
          .split('\n')
          .map((item) => item.trim())
          .filter(Boolean)
      })
    } catch (err) {
      console.error('Failed to save the restaurant', err)
      setError(describeError(err))
      setSaving(false)
    }
  }

  return (
    <Dialog title={restaurant ? `Edit ${restaurant.name}` : 'Add a restaurant'} onClose={onClose}>
      <form className="vstack gap-3" onSubmit={handleSubmit}>
        {error && (
          <div className="alert alert-danger py-2 mb-0" role="alert">
            {error}
          </div>
        )}
        <div>
          <label className="form-label small fw-semibold" htmlFor="restaurant-name">
            Name
          </label>
          <input
            id="restaurant-name"
            type="text"
            className="form-control"
            placeholder="Mario’s Pizzeria"
            maxLength={100}
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div className="row g-3">
          <div className="col-8">
            <label className="form-label small fw-semibold" htmlFor="restaurant-cuisine">
              Cuisine
            </label>
            <input
              id="restaurant-cuisine"
              type="text"
              className="form-control"
              placeholder="Italian"
              maxLength={50}
              value={cuisine}
              onChange={(event) => setCuisine(event.target.value)}
            />
          </div>
          <div className="col-4">
            <label className="form-label small fw-semibold" htmlFor="restaurant-rating">
              Rating
            </label>
            <input
              id="restaurant-rating"
              type="number"
              className="form-control"
              placeholder="0–5"
              min="0"
              max="5"
              step="0.1"
              value={rating}
              onChange={(event) => setRating(event.target.value)}
            />
          </div>
        </div>

        <fieldset>
          <legend className="form-label small fw-semibold">Opening hours</legend>
          {slots.map((slot, index) => (
            <div key={index} className="hours-row">
              <select
                className="form-select form-select-sm"
                aria-label="Day"
                value={slot.dayOfWeek}
                onChange={(event) => changeSlot(index, { dayOfWeek: Number(event.target.value) })}
              >
                {DAYS.map((day, i) => (
                  <option key={day} value={i + 1}>
                    {day}
                  </option>
                ))}
              </select>
              <input
                type="time"
                className="form-control form-control-sm"
                aria-label="Opens at"
                required
                value={slot.opensAt}
                onChange={(event) => changeSlot(index, { opensAt: event.target.value })}
              />
              <input
                type="time"
                className="form-control form-control-sm"
                aria-label="Closes at"
                required
                value={slot.closesAt}
                onChange={(event) => changeSlot(index, { closesAt: event.target.value })}
              />
              <button
                type="button"
                className="btn-close btn-sm"
                aria-label="Remove these hours"
                onClick={() => setSlots(slots.filter((_, i) => i !== index))}
              ></button>
            </div>
          ))}
          <div className="d-flex gap-3">
            {slots.length === 0 && (
              <button
                type="button"
                className="btn btn-link btn-sm px-0"
                onClick={() => addDays([1, 2, 3, 4, 5, 6, 7])}
              >
                Open every day
              </button>
            )}
            {slots.length < MAX_SLOTS && (
              <button
                type="button"
                className="btn btn-link btn-sm px-0"
                onClick={() => addDays([((slots.at(-1)?.dayOfWeek ?? 0) % 7) + 1])}
              >
                Add a day
              </button>
            )}
          </div>
        </fieldset>

        <div>
          <label className="form-label small fw-semibold" htmlFor="restaurant-menu">
            Menu
          </label>
          <textarea
            id="restaurant-menu"
            className="form-control"
            rows="4"
            placeholder={'Masala dosa\nIdli'}
            value={menu}
            onChange={(event) => setMenu(event.target.value)}
            aria-describedby="restaurant-menu-help"
          ></textarea>
          <div id="restaurant-menu-help" className="form-text">
            One dish per line.
          </div>
        </div>

        <div className="d-flex justify-content-end gap-2">
          <button type="button" className="btn btn-outline-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-auth-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
