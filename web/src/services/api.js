import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

export function obtenerCategorias(signal) {
  return api.get('/categorias', { signal }).then(({ data }) => data)
}

export default api
