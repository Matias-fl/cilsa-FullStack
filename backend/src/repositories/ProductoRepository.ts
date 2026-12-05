import type { Pool } from 'pg'
import type { Producto } from '../model.js'

export const columnasProducto = `
  id, codigo, vendedor_id AS "vendedorId",
  (SELECT vendedor.nombre FROM public.usuarios AS vendedor WHERE vendedor.id = vendedor_id) AS "vendedorNombre",
  nombre, descripcion,
  categoria_id AS "categoriaId",
  imagen_url AS "imagenUrl",
  precio_centavos AS "precioCentavos", stock
`

export type FiltrosCatalogo = {
  q?: string
  categoriaId?: number
  precioMinCentavos?: number
  precioMaxCentavos?: number
  conStock?: boolean
}

export type OrdenCatalogo = 'relevancia' | 'menor-precio' | 'mayor-precio'

export type Paginacion = {
  pagina: number
  porPagina: number
}

export type PaginaProductos = {
  productos: Producto[]
  total: number
}

export type RangoPrecio = {
  desdeCentavos?: number
  hastaCentavos?: number
  cantidad: number
}

export type FiltrosDisponibles = {
  categorias: { id: number; nombre: string; cantidad: number }[]
  precios: RangoPrecio[]
  conStock: number
}

type Dimension = 'categoria' | 'precio' | 'stock'

const ordenes: Record<OrdenCatalogo, string> = {
  relevancia: 'p.id',
  'menor-precio': 'p.precio_centavos, p.id',
  'mayor-precio': 'p.precio_centavos DESC, p.id',
}

function condicion(filtros: FiltrosCatalogo, excluir?: Dimension) {
  const partes: string[] = []
  const valores: unknown[] = []
  const parametro = (valor: unknown) => {
    valores.push(valor)
    return `$${valores.length}`
  }

  if (filtros.q !== undefined) partes.push(`strpos(lower(p.nombre), lower(${parametro(filtros.q)})) > 0`)
  if (filtros.categoriaId !== undefined && excluir !== 'categoria') {
    partes.push(`p.categoria_id = ${parametro(filtros.categoriaId)}`)
  }
  if (excluir !== 'precio') {
    if (filtros.precioMinCentavos !== undefined) partes.push(`p.precio_centavos >= ${parametro(filtros.precioMinCentavos)}`)
    if (filtros.precioMaxCentavos !== undefined) partes.push(`p.precio_centavos <= ${parametro(filtros.precioMaxCentavos)}`)
  }
  if (filtros.conStock && excluir !== 'stock') partes.push('p.stock > 0')

  return { donde: partes.length ? partes.join(' AND ') : 'TRUE', valores }
}

/** Redondea a un valor fácil de leer: $93, $450, $18.000. */
function redondearPrecio(centavos: number): number {
  const pesos = centavos / 100
  if (pesos < 10) return Math.max(1, Math.round(pesos)) * 100
  const escala = 10 ** (Math.floor(Math.log10(pesos)) - 1)
  return Math.round(pesos / escala) * escala * 100
}

export class ProductoRepository {
  constructor(private readonly pool: Pool) {}

  async listar(
    filtros: FiltrosCatalogo,
    { pagina, porPagina }: Paginacion,
    orden: OrdenCatalogo = 'relevancia'
  ): Promise<PaginaProductos> {
    const { donde, valores } = condicion(filtros)
    const limite = valores.length + 1
    const [conteo, resultado] = await Promise.all([
      this.pool.query<{ total: number }>(
        `SELECT count(*)::integer AS total FROM public.productos AS p WHERE ${donde}`,
        valores
      ),
      this.pool.query<Producto>(
        `SELECT ${columnasProducto}
         FROM public.productos AS p
         WHERE ${donde}
         ORDER BY ${ordenes[orden]}
         LIMIT $${limite} OFFSET $${limite + 1}`,
        [...valores, porPagina, (pagina - 1) * porPagina]
      ),
    ])
    return { productos: resultado.rows, total: conteo.rows[0].total }
  }

  async filtrosDisponibles(filtros: FiltrosCatalogo): Promise<FiltrosDisponibles> {
    const [categorias, precios, conStock] = await Promise.all([
      this.contarPorCategoria(filtros),
      this.rangosDePrecio(filtros),
      this.contarConStock(filtros),
    ])
    return { categorias, precios, conStock }
  }

  async buscarPorId(id: number): Promise<Producto | undefined> {
    const resultado = await this.pool.query<Producto>(
      `SELECT ${columnasProducto} FROM public.productos AS p WHERE id = $1`,
      [id]
    )
    return resultado.rows[0]
  }

  private async contarPorCategoria(filtros: FiltrosCatalogo) {
    const { donde, valores } = condicion(filtros, 'categoria')
    const resultado = await this.pool.query<{ id: number; nombre: string; cantidad: number }>(
      `SELECT c.id, c.nombre, count(*)::integer AS cantidad
       FROM public.productos AS p
       JOIN public.categorias AS c ON c.id = p.categoria_id
       WHERE ${donde}
       GROUP BY c.id, c.nombre
       ORDER BY cantidad DESC, c.nombre`,
      valores
    )
    return resultado.rows
  }

  private async rangosDePrecio(filtros: FiltrosCatalogo): Promise<RangoPrecio[]> {
    const { donde, valores } = condicion(filtros, 'precio')
    const cortes = await this.pool.query<{ primero: number | null; segundo: number | null }>(
      `SELECT percentile_disc(0.33) WITHIN GROUP (ORDER BY p.precio_centavos) AS primero,
              percentile_disc(0.66) WITHIN GROUP (ORDER BY p.precio_centavos) AS segundo
       FROM public.productos AS p
       WHERE ${donde}`,
      valores
    )
    const { primero, segundo } = cortes.rows[0]
    if (primero === null || segundo === null) return []

    const limiteBajo = redondearPrecio(primero)
    const limiteAlto = redondearPrecio(segundo)
    const n = valores.length
    const conteo = await this.pool.query<{ bajo: number; medio: number; alto: number }>(
      `SELECT count(*) FILTER (WHERE p.precio_centavos <= $${n + 1})::integer AS bajo,
              count(*) FILTER (WHERE p.precio_centavos > $${n + 1} AND p.precio_centavos <= $${n + 2})::integer AS medio,
              count(*) FILTER (WHERE p.precio_centavos > $${n + 2})::integer AS alto
       FROM public.productos AS p
       WHERE ${donde}`,
      [...valores, limiteBajo, Math.max(limiteBajo, limiteAlto)]
    )
    const { bajo, medio, alto } = conteo.rows[0]
    const rangos: RangoPrecio[] = [
      { hastaCentavos: limiteBajo, cantidad: bajo },
      { desdeCentavos: limiteBajo, hastaCentavos: limiteAlto, cantidad: medio },
      { desdeCentavos: Math.max(limiteBajo, limiteAlto), cantidad: alto },
    ]
    return rangos.filter(rango => rango.cantidad > 0)
  }

  private async contarConStock(filtros: FiltrosCatalogo) {
    const { donde, valores } = condicion(filtros, 'stock')
    const resultado = await this.pool.query<{ cantidad: number }>(
      `SELECT count(*)::integer AS cantidad FROM public.productos AS p WHERE ${donde} AND p.stock > 0`,
      valores
    )
    return resultado.rows[0].cantidad
  }
}
