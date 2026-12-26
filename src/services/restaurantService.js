import { api } from './api'

export const restaurantService = {
  // Names only, so it also answers while the details are not available.
  list: (groupId) => api.get(`/groups/${groupId}/restaurants`),
  details: (groupId) => api.get(`/groups/${groupId}/restaurants/details`),
  detailsOfRound: (roundId) => api.get(`/rounds/${roundId}/restaurants`),
  add: (groupId, restaurant) => api.post(`/groups/${groupId}/restaurants`, restaurant),
  update: (groupId, id, restaurant) => api.put(`/groups/${groupId}/restaurants/${id}`, restaurant),
  remove: (groupId, id) => api.delete(`/groups/${groupId}/restaurants/${id}`)
}
