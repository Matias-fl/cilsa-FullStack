import type { Pool, PoolClient } from 'pg'
import { enTransaccion } from '../database/enTransaccion.js'
import type { Compra, DetalleCompra, LineaCompra } from '../model.js'
import { CarritoTransaccion } from './CarritoRepository.js'

export class CompraTransaccion {
  constructor(private readonly cliente: PoolClient) {}

  async guardar(carritoId: string, usuarioId: number, totalCentavos: bigint, detalles: LineaCompra[]): Promise<Compra> {
    const resultado = await this.cliente.query<Pick<Compra, 'id' | 'fecha'>>(
      `INSERT INTO public.compras (carrito_id, usuario_id, total_centavos, fecha)
       VALUES ($1, $2, $3, clock_timestamp())
       RETURNING id, fecha`,
      [carritoId, usuarioId, totalCentavos.toString()]
    )
    const { id, fecha } = resultado.rows[0]

    await this.cliente.query(
      `INSERT INTO public.detalles_compra (compra_id, producto_id, cantidad, precio_unitario_centavos)
       SELECT $1, detalle.producto_id, detalle.cantidad, detalle.precio
       FROM unnest($2::integer[], $3::integer[], $4::integer[])
            AS detalle(producto_id, cantidad, precio)`,
      [
        id,
        detalles.map(detalle => detalle.productoId),
        detalles.map(detalle => detalle.cantidad),
        detalles.map(detalle => detalle.precioUnitarioCentavos),
      ]
    )
    return { id, fecha, totalCentavos, detalles }
  }

  async descontarStock(detalles: DetalleCompra[]): Promise<void> {
    await this.cliente.query(
      `UPDATE public.productos AS producto
       SET stock = producto.stock - detalle.cantidad
       FROM unnest($1::integer[], $2::integer[]) AS detalle(producto_id, cantidad)
       WHERE producto.id = detalle.producto_id`,
      [detalles.map(detalle => detalle.productoId), detalles.map(detalle => detalle.cantidad)]
    )
  }
}

export class CompraRepository {
  constructor(private readonly pool: Pool) {}

  listarPorUsuario(usuarioId: number): Promise<Compra[]> {
    return this.buscar(usuarioId)
  }

  async buscarPorId(usuarioId: number, compraId: number): Promise<Compra | undefined> {
    const [compra] = await this.buscar(usuarioId, compraId)
    return compra
  }

  private async buscar(usuarioId: number, compraId?: number): Promise<Compra[]> {
    type FilaCompra = Pick<Compra, 'id' | 'fecha'> & {
      totalCentavos: string
      detalles: Omit<LineaCompra, 'subtotalCentavos'>[]
    }
    const resultado = await this.pool.query<FilaCompra>(
      `SELECT compra.id, compra.fecha, compra.total_centavos::text AS "totalCentavos",
              json_agg(json_build_object(
                'productoId', detalle.producto_id,
                'nombre', producto.nombre,
                'imagenUrl', producto.imagen_url,
                'cantidad', detalle.cantidad,
                'precioUnitarioCentavos', detalle.precio_unitario_centavos
              ) ORDER BY detalle.producto_id) AS detalles
       FROM public.compras AS compra
       JOIN public.detalles_compra AS detalle ON detalle.compra_id = compra.id
       JOIN public.productos AS producto ON producto.id = detalle.producto_id
       WHERE compra.usuario_id = $1
         AND ($2::integer IS NULL OR compra.id = $2)
       GROUP BY compra.id
       ORDER BY compra.fecha DESC, compra.id DESC`,
      [usuarioId, compraId ?? null]
    )
    return resultado.rows.map(compra => ({
      ...compra,
      totalCentavos: BigInt(compra.totalCentavos),
      detalles: compra.detalles.map(detalle => ({
        ...detalle,
        subtotalCentavos: BigInt(detalle.precioUnitarioCentavos) * BigInt(detalle.cantidad),
      })),
    }))
  }

  enTransaccion<T>(operacion: (carrito: CarritoTransaccion, compras: CompraTransaccion) => Promise<T>): Promise<T> {
    return enTransaccion(this.pool, cliente =>
      operacion(new CarritoTransaccion(cliente), new CompraTransaccion(cliente))
    )
  }
}
