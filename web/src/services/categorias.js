import api from './api.js'

export function categorias(signal) {
  return api.get('/categorias', { signal }).then(({ data }) => data)
}
