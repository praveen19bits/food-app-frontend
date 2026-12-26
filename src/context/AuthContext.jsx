import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { authService } from '../services/authService'
import { ApiError, onUnauthorized } from '../services/api'

const AuthContext = createContext(null)

// status: 'loading' until the server has said whether there is a session,
// 'unavailable' if it couldn't be asked, otherwise 'ready'.
const LOADING = { status: 'loading', user: null, sessionExpired: false }
const UNAVAILABLE = { status: 'unavailable', user: null, sessionExpired: false }
const LOGGED_OUT = { status: 'ready', user: null, sessionExpired: false }
const EXPIRED = { status: 'ready', user: null, sessionExpired: true }
// Logged out by the user, not found to be logged out.
const USER_LOGGED_OUT = { ...LOGGED_OUT, userLoggedOut: true }
const loggedIn = (user) => ({ status: 'ready', user, sessionExpired: false })

export function AuthProvider({ children }) {
  const [session, setSession] = useState(LOADING)
  const { status, user, sessionExpired, userLoggedOut = false } = session
  const isLoggedIn = user !== null

  useEffect(() => {
    if (status !== 'loading') return undefined
    let cancelled = false

    authService
      .me()
      .then((me) => {
        if (!cancelled) setSession(loggedIn(me))
      })
      .catch((err) => {
        if (cancelled) return
        // 401: no session. 404: the session's account no longer exists.
        if (err instanceof ApiError && (err.status === 401 || err.status === 404)) {
          setSession(LOGGED_OUT)
        } else {
          console.error('Failed to load current session', err)
          setSession(UNAVAILABLE)
        }
      })

    return () => {
      cancelled = true
    }
  }, [status])

  // Any request can be the one that finds the session has expired. A 401 while
  // logged out is something else, such as a wrong password.
  useEffect(() => onUnauthorized(() => setSession((current) => (current.user ? EXPIRED : current))), [])

  // A tab may be reopened days later, so check the session before the user
  // starts doing something. An expired one is handled by onUnauthorized above.
  useEffect(() => {
    if (!isLoggedIn) return undefined

    function checkSession() {
      if (document.visibilityState !== 'visible') return
      authService
        .me()
        .then((me) => setSession((current) => (current.user ? loggedIn(me) : current)))
        .catch((err) => {
          if (!(err instanceof ApiError && err.status === 401)) {
            console.error('Failed to check current session', err)
          }
        })
    }

    document.addEventListener('visibilitychange', checkSession)
    return () => document.removeEventListener('visibilitychange', checkSession)
  }, [isLoggedIn])

  const retry = useCallback(() => setSession(LOADING), [])

  const signup = useCallback(async (data) => {
    const created = await authService.signup(data)
    setSession(loggedIn(created))
    return created
  }, [])

  const login = useCallback(async (data) => {
    const me = await authService.login(data)
    setSession(loggedIn(me))
    return me
  }, [])

  // Only forgets the user once the server has ended the session. If the request
  // fails, the caller must say so: the user may still be logged in.
  const logout = useCallback(async () => {
    await authService.logout()
    setSession(USER_LOGGED_OUT)
  }, [])

  return (
    <AuthContext.Provider value={{ status, user, sessionExpired, userLoggedOut, retry, signup, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
