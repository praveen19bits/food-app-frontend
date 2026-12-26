import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import LoadState from '../components/LoadState'
import Page from '../components/Page'
import { useToast } from '../context/ToastContext'
import { ApiError } from '../services/api'
import { groupService } from '../services/groupService'

// Opening an invite link makes the user a member (UC-005). Opening it again does no harm.
export default function InvitePage() {
  const { code } = useParams()
  const [attempt, setAttempt] = useState(0)
  const [error, setError] = useState(null)
  const navigate = useNavigate()
  const showToast = useToast()

  useEffect(() => {
    let cancelled = false
    groupService
      .join(code)
      .then((group) => {
        if (cancelled) return
        showToast(`You’re in ${group.name}`)
        navigate(`/groups/${group.id}`, { replace: true })
      })
      .catch((err) => {
        if (!cancelled) setError(err)
      })
    return () => {
      cancelled = true
    }
  }, [code, attempt, navigate, showToast])

  return (
    <Page>
      {error instanceof ApiError && error.status === 404 ? (
        <div className="text-center py-5" role="alert">
          <h1 className="h4">This invite link is not valid</h1>
          <p className="text-muted">The owner may have replaced it. Ask for the current one.</p>
          <Link className="btn btn-auth-primary" to="/home">
            My groups
          </Link>
        </div>
      ) : (
        <LoadState
          error={error}
          onRetry={() => {
            setError(null)
            setAttempt(attempt + 1)
          }}
        />
      )}
    </Page>
  )
}
