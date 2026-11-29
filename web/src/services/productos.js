import api from './api.js'

export function productos({ q, categoriaId } = {}, signal) {
  return api.get('/productos', { params: { q: q?.trim() || undefined, categoriaId }, signal }).then(({ data }) => data)
}

export function producto(productoId, signal) {
  return api.get(`/productos/${productoId}`, { signal }).then(({ data }) => data)
}
