import { api } from './api'

const RETRY_DELAYS_MS = [1000, 2000]

// A vote that got lost on a weak network is sent again. That is safe: the server
// counts one vote per member, and accepts a repeated vote even after closing
// (UC-023, UC-024).
async function vote(roundId, restaurantId) {
  for (const delay of [...RETRY_DELAYS_MS, null]) {
    try {
      return await api.put(`/rounds/${roundId}/vote`, { restaurantId })
    } catch (error) {
      const lost = error instanceof TypeError
      if (!lost || delay === null) throw error
      await new Promise((resolve) => setTimeout(resolve, delay))
    }
  }
}

export const roundService = {
  open: (groupId, { closingTime, title }) =>
    api.post(`/groups/${groupId}/rounds`, { closingTime, title }),
  get: (roundId) => api.get(`/rounds/${roundId}`),
  close: (roundId) => api.post(`/rounds/${roundId}/close`),
  vote,
  history: (groupId, before) =>
    api.get(`/groups/${groupId}/rounds${before ? `?before=${before}` : ''}`),
  photos: (roundId, before) =>
    api.get(`/rounds/${roundId}/photos${before ? `?before=${before}` : ''}`),
  uploadPhoto: (roundId, file, onProgress) =>
    api.upload(`/rounds/${roundId}/photos`, file, onProgress),
  payments: (roundId) => api.get(`/rounds/${roundId}/payments`),
  pay: (roundId, { amount, currency }, idempotencyKey) =>
    api.post(`/rounds/${roundId}/payments`, { amount, currency }, { 'Idempotency-Key': idempotencyKey })
}
