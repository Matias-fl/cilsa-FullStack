import { DatosInvalidosError } from './datosInvalidosError.js'

export const productosPorPaginaPredeterminado = 24
export const productosPorPaginaMaximo = 100

export function validarId(valor, campo) {
  const id = typeof valor === 'string' && /^\d+$/.test(valor) ? Number(valor) : NaN
  return validarEnteroPositivo(id, campo)
}

export function validarEnteroPositivo(valor, campo) {
  if (!Number.isInteger(valor) || valor < 1 || valor > 2147483647) {
    throw new DatosInvalidosError(`${campo} debe ser un entero positivo de 32 bits.`)
  }

  return valor
}

export const ordenesCatalogo = ['relevancia', 'menor-precio', 'mayor-precio']

function validarCentavos(valor, campo) {
  if (valor === undefined) return undefined
  const centavos = typeof valor === 'string' && /^\d+$/.test(valor) ? Number(valor) : NaN
  if (!Number.isSafeInteger(centavos) || centavos > 2147483647) {
    throw new DatosInvalidosError(`${campo} debe ser un entero no negativo de 32 bits.`)
  }
  return centavos
}

export function validarFiltros({ q, categoriaId, precioMinCentavos, precioMaxCentavos, conStock }) {
  const busqueda = typeof q === 'string' ? q.trim() : undefined
  if (q !== undefined && (!busqueda || busqueda.includes('\0'))) {
    throw new DatosInvalidosError('q debe contener un texto de búsqueda válido.')
  }
  if (conStock !== undefined && conStock !== 'true' && conStock !== 'false') {
    throw new DatosInvalidosError('conStock debe ser true o false.')
  }

  const filtros = {
    q: busqueda,
    categoriaId: categoriaId === undefined ? undefined : validarId(categoriaId, 'categoriaId'),
    precioMinCentavos: validarCentavos(precioMinCentavos, 'precioMinCentavos'),
    precioMaxCentavos: validarCentavos(precioMaxCentavos, 'precioMaxCentavos'),
    conStock: conStock === 'true',
  }
  if (filtros.precioMinCentavos !== undefined && filtros.precioMaxCentavos !== undefined
    && filtros.precioMinCentavos > filtros.precioMaxCentavos) {
    throw new DatosInvalidosError('precioMinCentavos no puede ser mayor que precioMaxCentavos.')
  }

  return filtros
}

export function validarOrden(orden) {
  if (orden === undefined) return 'relevancia'
  if (!ordenesCatalogo.includes(orden)) {
    throw new DatosInvalidosError(`orden debe ser uno de: ${ordenesCatalogo.join(', ')}.`)
  }
  return orden
}

export function validarPaginacion({ pagina, porPagina }) {
  const paginacion = {
    pagina: pagina === undefined ? 1 : validarId(pagina, 'pagina'),
    porPagina: porPagina === undefined ? productosPorPaginaPredeterminado : validarId(porPagina, 'porPagina'),
  }
  if (paginacion.porPagina > productosPorPaginaMaximo) {
    throw new DatosInvalidosError(`porPagina no puede superar ${productosPorPaginaMaximo}.`)
  }

  return paginacion
}
