import { api } from './api'

export const groupService = {
  list: () => api.get('/groups'),
  get: (groupId) => api.get(`/groups/${groupId}`),
  create: ({ name, timeZone }) => api.post('/groups', { name, timeZone }),
  invite: (groupId, { replace = false } = {}) =>
    api.post(`/groups/${groupId}/invite${replace ? '?replace=true' : ''}`),
  join: (code) => api.post(`/invites/${encodeURIComponent(code)}/join`)
}
