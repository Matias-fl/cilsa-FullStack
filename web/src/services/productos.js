import api from './api.js'

export function productos({ q, categoriaId, pagina, porPagina } = {}, signal) {
  const params = { q: q?.trim() || undefined, categoriaId, pagina, porPagina }
  return api.get('/productos', { params, signal }).then(({ data }) => data)
}

export function producto(productoId, signal) {
  return api.get(`/productos/${productoId}`, { signal }).then(({ data }) => data)
}
