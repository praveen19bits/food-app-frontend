// In dev, left empty so requests go through the Vite proxy (see vite.config.js)
// and stay same-origin. In production, set VITE_API_BASE_URL to the deployed
// backend's origin, e.g. https://api.food-app.example.com
const SERVER_URL = import.meta.env.VITE_API_BASE_URL ?? ''
const API_BASE_URL = `${SERVER_URL}/api`

// Photo addresses are paths on the backend, or complete addresses of a CDN.
export function serverUrl(address) {
  return address.startsWith('/') ? `${SERVER_URL}${address}` : address
}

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

// The cookie comes first: other windows share it, so it is never out of date.
const csrfToken = () => readCsrfCookie() ?? lastCsrfToken

function toApiError(status, data) {
  if (status === 401) unauthorizedListener?.()
  const details = Array.isArray(data.errors) ? data.errors.join(' ') : ''
  return new ApiError(details || data.detail || `Request failed with status ${status}`, status, data)
}

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

async function fetchApi(endpoint, options = {}) {
  const method = (options.method || 'GET').toUpperCase()
  const headers = { 'Content-Type': 'application/json', ...options.headers }

  if (MUTATING_METHODS.has(method)) {
    const token = csrfToken()
    if (token) {
      headers['X-XSRF-TOKEN'] = token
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
    throw toApiError(response.status, await response.json().catch(() => ({})))
  }

  if (response.status === 204) {
    return null
  }

  return await response.json()
}

// fetch can't report the progress of an upload, so this uses XMLHttpRequest.
function upload(endpoint, file, onProgress) {
  return new Promise((resolve, reject) => {
    const form = new FormData()
    form.append('file', file)
    const request = new XMLHttpRequest()
    request.open('POST', `${API_BASE_URL}${endpoint}`)
    request.withCredentials = true
    request.responseType = 'json'
    const token = csrfToken()
    if (token) request.setRequestHeader('X-XSRF-TOKEN', token)
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total)
    }
    request.onload = () => {
      lastCsrfToken = request.getResponseHeader('X-XSRF-TOKEN') ?? lastCsrfToken
      if (request.status < 300) resolve(request.response)
      else reject(toApiError(request.status, request.response ?? {}))
    }
    request.onerror = () => reject(new TypeError('Upload failed'))
    request.send(form)
  })
}

const withBody = (method) => (endpoint, data, headers) =>
  fetchApi(endpoint, { method, body: JSON.stringify(data), headers })

export const api = {
  get: (endpoint) => fetchApi(endpoint),
  post: withBody('POST'),
  put: withBody('PUT'),
  delete: (endpoint) => fetchApi(endpoint, { method: 'DELETE' }),
  upload
}

// What to tell the user. Only messages of the API are meant for them.
export function describeError(error) {
  if (error instanceof ApiError && error.status < 500) return error.message
  if (error instanceof ApiError && error.status === 503) return error.message
  if (error instanceof TypeError) return 'We can’t reach Lunch Roulette. Check your connection and try again.'
  return 'Something went wrong. Please try again.'
}
