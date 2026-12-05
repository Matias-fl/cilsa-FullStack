import api from './api.js'

// La base de ejemplo trae publicaciones a $0: la web no las muestra en listados, búsquedas ni filtros.
const precioMinimoVisible = 1

export function productos({ q, categoriaId, precioMinCentavos, precioMaxCentavos, conStock, orden, pagina, porPagina } = {}, signal) {
  const params = {
    q: q?.trim() || undefined, categoriaId, conStock, orden, pagina, porPagina,
    precioMinCentavos: Math.max(precioMinCentavos ?? 0, precioMinimoVisible),
    precioMaxCentavos,
  }
  return api.get('/productos', { params, signal }).then(({ data }) => data)
}

export function producto(productoId, signal) {
  return api.get(`/productos/${productoId}`, { signal }).then(({ data }) => data)
}
