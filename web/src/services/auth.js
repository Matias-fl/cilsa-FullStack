import api from './api.js'

export function login(email, password) {
  return api.post('/login', { email, password })
}

export function register(name, email, password, image) {
  return api.post('/register', { name, email, password, image })
}
