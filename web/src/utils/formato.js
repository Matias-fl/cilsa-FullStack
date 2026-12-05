const moneda = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

export function formatearPrecio(centavos) {
  return moneda.format(Number(centavos) / 100)
}

export function cuotaDe(centavos, cuotas = 3) {
  return formatearPrecio(Math.round(Number(centavos) / cuotas))
}

export function formatearFecha(fecha) {
  return new Date(fecha).toLocaleString('es-AR', { dateStyle: 'long', timeStyle: 'short' })
}

export function mensajeDeError(error) {
  return error?.response?.data?.mensaje ?? 'No se pudo completar la operación. Probá de nuevo.'
}
