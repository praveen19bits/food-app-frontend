import { useState } from 'react'
import { useToast } from '../context/ToastContext'
import { describeError } from '../services/api'
import { groupService } from '../services/groupService'
import ConfirmDialog from './ConfirmDialog'

export default function InvitePanel({ groupId }) {
  const [code, setCode] = useState(null)
  const [busy, setBusy] = useState(false)
  const [replacing, setReplacing] = useState(false)
  const showToast = useToast()
  const link = `${window.location.origin}/invite/${code}`

  async function show() {
    setBusy(true)
    try {
      setCode((await groupService.invite(groupId)).code)
    } catch (err) {
      showToast(describeError(err), 'danger')
    } finally {
      setBusy(false)
    }
  }

  async function replace() {
    setCode((await groupService.invite(groupId, { replace: true })).code)
    setReplacing(false)
    showToast('The old link no longer works')
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(link)
      showToast('Link copied')
    } catch {
      showToast('Copying didn’t work. Select the link and copy it.', 'danger')
    }
  }

  return (
    <section className="card border-0 shadow-sm" aria-labelledby="invite-title">
      <div className="card-body">
        <h2 id="invite-title" className="h6">
          Invite people
        </h2>
        {code ? (
          <>
            <div className="d-flex gap-2">
              <input
                className="form-control form-control-sm"
                aria-label="Invite link"
                readOnly
                value={link}
                onFocus={(event) => event.target.select()}
              />
              <button type="button" className="btn btn-sm btn-auth-primary" onClick={copy}>
                Copy
              </button>
            </div>
            <p className="small text-muted mt-2 mb-0">
              Anyone with this link can join.{' '}
              <button type="button" className="btn btn-link btn-sm p-0 align-baseline" onClick={() => setReplacing(true)}>
                Replace it
              </button>
            </p>
          </>
        ) : (
          <button type="button" className="btn btn-sm btn-outline-maroon" onClick={show} disabled={busy}>
            Get invite link
          </button>
        )}
      </div>
      {replacing && (
        <ConfirmDialog
          title="Replace the invite link?"
          confirmLabel="Replace link"
          onConfirm={replace}
          onClose={() => setReplacing(false)}
        >
          The current link stops working. Members stay in the group.
        </ConfirmDialog>
      )}
    </section>
  )
}
