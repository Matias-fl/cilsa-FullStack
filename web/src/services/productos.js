import api from './api.js'

export function productos({ q, categoriaId, precioMinCentavos, precioMaxCentavos, conStock, orden, pagina, porPagina } = {}, signal) {
  const params = {
    q: q?.trim() || undefined, categoriaId, conStock, orden, pagina, porPagina, precioMinCentavos, precioMaxCentavos,
  }
  return api.get('/productos', { params, signal }).then(({ data }) => data)
}

export function producto(productoId, signal) {
  return api.get(`/productos/${productoId}`, { signal }).then(({ data }) => data)
}
