import api from './api.js'

export function compras(signal) {
  return api.get('/compras', { signal }).then(({ data }) => data)
}

export function compra(compraId, signal) {
  return api.get(`/compras/${compraId}`, { signal }).then(({ data }) => data)
}

export function confirmarCompra() {
  return api.post('/compras').then(({ data }) => data)
}
