// In dev, left empty so requests go through the Vite proxy (see vite.config.js)
// and stay same-origin. In production, set VITE_API_BASE_URL to the deployed
// backend's origin, e.g. https://api.food-app.example.com
const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL ?? ''}/api`

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

function readCsrfCookie() {
  const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/)
  return match ? decodeURIComponent(match[1]) : null
}

// The API repeats the token in a header of its responses. On a different host
// its cookie isn't in document.cookie, so the header is the only way to get it.
let lastCsrfToken = null

let unauthorizedListener = null

// Calls the listener whenever a request is rejected because there is no valid
// session. Returns a function that removes it.
export function onUnauthorized(listener) {
  unauthorizedListener = listener
  return () => {
    if (unauthorizedListener === listener) unauthorizedListener = null
  }
}

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

async function fetchApi(endpoint, options = {}) {
  const method = (options.method || 'GET').toUpperCase()
  const headers = { 'Content-Type': 'application/json', ...options.headers }

  if (MUTATING_METHODS.has(method)) {
    // The cookie comes first: other windows share it, so it is never out of date.
    const csrfToken = readCsrfCookie() ?? lastCsrfToken
    if (csrfToken) {
      headers['X-XSRF-TOKEN'] = csrfToken
    }
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    // 'include' (not 'same-origin') because the backend may be on a
    // different origin in production; the backend's CORS config must grant
    // this origin credentialed access (see CorsConfig on the backend).
    credentials: 'include',
    ...options,
    method,
    headers
  })

  lastCsrfToken = response.headers.get('X-XSRF-TOKEN') ?? lastCsrfToken

  if (!response.ok) {
    if (response.status === 401) unauthorizedListener?.()
    const errorData = await response.json().catch(() => ({}))
    const message = errorData.detail || `Request failed with status ${response.status}`
    throw new ApiError(message, response.status, errorData)
  }

  if (response.status === 204) {
    return null
  }

  return await response.json()
}

export const api = {
  get: (endpoint) => fetchApi(endpoint, { method: 'GET' }),
  post: (endpoint, data) =>
    fetchApi(endpoint, {
      method: 'POST',
      body: JSON.stringify(data)
    })
}
