import { api } from './api'

export const authService = {
  signup: ({ name, email, password }) => api.post('/auth/signup', { name, email, password }),
  login: ({ email, password, keepLoggedIn }) =>
    api.post('/auth/login', { email, password, keepLoggedIn }),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me')
}
