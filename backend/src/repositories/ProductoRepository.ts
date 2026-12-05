import type { Pool } from 'pg'
import type { Producto } from '../model.js'

export const columnasProducto = `
  id, codigo, vendedor_id AS "vendedorId", nombre, descripcion,
  categoria_id AS "categoriaId",
  imagen_url AS "imagenUrl",
  precio_centavos AS "precioCentavos", stock
`

export type FiltrosCatalogo = {
  q?: string
  categoriaId?: number
}

export type Paginacion = {
  pagina: number
  porPagina: number
}

export type PaginaProductos = {
  productos: Producto[]
  total: number
}

const condicionFiltros = `
  ($1::text IS NULL OR strpos(lower(nombre), lower($1)) > 0)
  AND ($2::integer IS NULL OR categoria_id = $2)
`

export class ProductoRepository {
  constructor(private readonly pool: Pool) {}

  async listar(
    { q, categoriaId }: FiltrosCatalogo,
    { pagina, porPagina }: Paginacion
  ): Promise<PaginaProductos> {
    const filtros = [q ?? null, categoriaId ?? null]
    const [conteo, resultado] = await Promise.all([
      this.pool.query<{ total: number }>(
        `SELECT count(*)::integer AS total FROM public.productos WHERE ${condicionFiltros}`,
        filtros
      ),
      this.pool.query<Producto>(
        `SELECT ${columnasProducto}
         FROM public.productos
         WHERE ${condicionFiltros}
         ORDER BY id
         LIMIT $3 OFFSET $4`,
        [...filtros, porPagina, (pagina - 1) * porPagina]
      ),
    ])
    return { productos: resultado.rows, total: conteo.rows[0].total }
  }

  async buscarPorId(id: number): Promise<Producto | undefined> {
    const resultado = await this.pool.query<Producto>(
      `SELECT ${columnasProducto} FROM public.productos WHERE id = $1`,
      [id]
    )
    return resultado.rows[0]
  }
}
