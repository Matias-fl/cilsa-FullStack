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

/** El servidor no respondió: sin red, API apagada o el proxy de Vite devolvió 502/503/504. */
export function sinConexion(error) {
  return Boolean(error?.isAxiosError) && (!error.response || [502, 503, 504].includes(error.response.status))
}

/** La API respondió que el recurso no existe o que el identificador no es válido. */
export function noEncontrado(error) {
  return [400, 404].includes(error?.response?.status)
}

export function mensajeDeError(error) {
  if (sinConexion(error)) return 'No pudimos conectarnos con el servidor. Probá de nuevo en unos segundos.'
  return error?.response?.data?.mensaje ?? 'No se pudo completar la operación. Probá de nuevo.'
}
