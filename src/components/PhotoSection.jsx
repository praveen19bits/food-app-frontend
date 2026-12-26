import { useRef, useState } from 'react'
import { useToast } from '../context/ToastContext'
import { usePolling } from '../hooks/usePolling'
import { describeError, serverUrl } from '../services/api'
import { roundService } from '../services/roundService'
import Dialog from './Dialog'

const MAX_BYTES = 10 * 1024 * 1024
const REFRESH_MS = 30000

export default function PhotoSection({ roundId }) {
  const { data: newest, error, refresh } = usePolling(() => roundService.photos(roundId), REFRESH_MS)
  // Pages after the first: { photos, nextBefore }
  const [older, setOlder] = useState(null)
  const [progress, setProgress] = useState(null)
  const [uploadError, setUploadError] = useState(null)
  const [opened, setOpened] = useState(null)
  const input = useRef(null)
  const showToast = useToast()

  async function upload(event) {
    const file = event.target.files[0]
    // So that the same file can be chosen again after an error.
    event.target.value = ''
    if (!file) return
    setUploadError(null)
    // The server checks this too. Checking here saves a long upload in vain.
    if (file.size > MAX_BYTES) {
      setUploadError('Photo is too large (max 10 MB)')
      return
    }
    setProgress(0)
    try {
      await roundService.uploadPhoto(roundId, file, setProgress)
      showToast('Photo added')
      await refresh()
    } catch (err) {
      console.error('Failed to upload a photo', err)
      setUploadError(describeError(err))
    } finally {
      setProgress(null)
    }
  }

  async function loadOlder() {
    try {
      const page = await roundService.photos(roundId, older?.nextBefore ?? newest.nextBefore)
      setOlder((current) => ({
        photos: [...(current?.photos ?? []), ...page.photos],
        nextBefore: page.nextBefore
      }))
    } catch (err) {
      showToast(describeError(err), 'danger')
    }
  }

  // New photos move others from the first page to the ones loaded before.
  const byId = new Map([...(newest?.photos ?? []), ...(older?.photos ?? [])].map((photo) => [photo.id, photo]))
  const photos = [...byId.values()].sort((a, b) => b.id - a.id)
  const more = older ? older.nextBefore : newest?.nextBefore
  const percent = Math.round((progress ?? 0) * 100)

  return (
    <section aria-labelledby="photos-title">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h2 id="photos-title" className="h5 mb-0">
          Photos
        </h2>
        <button
          type="button"
          className="btn btn-sm btn-outline-maroon"
          disabled={progress !== null}
          onClick={() => input.current.click()}
        >
          <i className="bi bi-camera me-1" aria-hidden="true"></i>
          Add photo
        </button>
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png"
          className="d-none"
          aria-label="Choose a photo"
          onChange={upload}
        />
      </div>

      {progress !== null && (
        <div className="mb-3">
          <div
            className="progress"
            role="progressbar"
            aria-label="Uploading the photo"
            aria-valuenow={percent}
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div className="progress-bar bg-maroon" style={{ width: `${percent}%` }}></div>
          </div>
          <p className="small text-muted mb-0">{percent < 100 ? `Uploading… ${percent}%` : 'Processing…'}</p>
        </div>
      )}
      {uploadError && (
        <div className="alert alert-danger py-2" role="alert">
          {uploadError}
        </div>
      )}

      {!newest && !error && <p className="text-muted">Loading photos…</p>}
      {!newest && error && <p className="text-muted">{describeError(error)}</p>}
      {newest && photos.length === 0 && (
        <p className="text-muted mb-0">
          {newest.removed ? 'Photos no longer available' : 'No photos yet. Add the first one.'}
        </p>
      )}

      <div className="photo-grid">
        {photos.map((photo) => (
          <button key={photo.id} type="button" className="photo-tile" onClick={() => setOpened(photo)}>
            <img src={serverUrl(photo.previewUrl)} alt={`From ${photo.uploadedBy}`} loading="lazy" />
          </button>
        ))}
      </div>
      {more && (
        <button type="button" className="btn btn-link link-secondary mt-2" onClick={loadOlder}>
          Show older photos
        </button>
      )}

      {opened && (
        <Dialog title={`Photo from ${opened.uploadedBy}`} onClose={() => setOpened(null)} wide>
          <img className="photo-full" src={serverUrl(opened.url)} alt={`From ${opened.uploadedBy}`} />
        </Dialog>
      )}
    </section>
  )
}
