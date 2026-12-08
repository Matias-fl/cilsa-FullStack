import api from './api.js'

export function carrito(signal) {
  return api.get('/carrito', { signal }).then(({ data }) => data)
}

export function agregarItem(productoId, cantidad) {
  return api.post('/carrito/items', { productoId, cantidad }).then(({ data }) => data)
}

export function cambiarCantidad(productoId, cantidad) {
  return api.patch(`/carrito/items/${productoId}`, { cantidad }).then(({ data }) => data)
}

export function vaciarCarrito() {
  return api.delete('/carrito').then(({ data }) => data)
}

export function quitarItem(productoId) {
  return api.delete(`/carrito/items/${productoId}`).then(({ data }) => data)
}
