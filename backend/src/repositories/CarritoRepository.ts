import { randomUUID } from 'node:crypto'
import type { Pool, PoolClient } from 'pg'
import { enTransaccion } from '../database/enTransaccion.js'
import type { ItemCarrito, Producto } from '../model.js'
import { columnasProducto } from './ProductoRepository.js'

type ItemConProducto = { producto: Producto, cantidad: number }

export class CarritoTransaccion {
  constructor(private readonly cliente: PoolClient) {}

  /**
   * Devuelve el carrito del usuario, creándolo si no tiene, bloqueado hasta el fin de la transacción.
   * Devuelve undefined si el usuario ya no existe (por ejemplo, un token de una base recreada).
   */
  async bloquearCarrito(usuarioId: number): Promise<string | undefined> {
    // ON CONFLICT evita que dos pedidos simultáneos creen dos carritos para el mismo usuario.
    await this.cliente.query(
      `INSERT INTO public.carritos (id, usuario_id)
       SELECT $1, id FROM public.usuarios WHERE id = $2
       ON CONFLICT (usuario_id) DO NOTHING`,
      [randomUUID(), usuarioId]
    )
    const resultado = await this.cliente.query<{ id: string }>(
      'SELECT id FROM public.carritos WHERE usuario_id = $1 FOR UPDATE',
      [usuarioId]
    )
    return resultado.rows[0]?.id
  }

  async buscarCantidad(carritoId: string, productoId: number): Promise<number | undefined> {
    const resultado = await this.cliente.query<Pick<ItemCarrito, 'cantidad'>>(
      'SELECT cantidad FROM public.items_carrito WHERE carrito_id = $1 AND producto_id = $2',
      [carritoId, productoId]
    )
    return resultado.rows[0]?.cantidad
  }

  async consultarStock(productoId: number): Promise<number | undefined> {
    const resultado = await this.cliente.query<Pick<Producto, 'stock'>>(
      'SELECT stock FROM public.productos WHERE id = $1 FOR SHARE',
      [productoId]
    )
    return resultado.rows[0]?.stock
  }

  async guardarCantidad(carritoId: string, productoId: number, cantidad: number): Promise<void> {
    await this.cliente.query(
      `INSERT INTO public.items_carrito (carrito_id, producto_id, cantidad)
       VALUES ($1, $2, $3)
       ON CONFLICT (carrito_id, producto_id) DO UPDATE SET cantidad = EXCLUDED.cantidad`,
      [carritoId, productoId, cantidad]
    )
  }

  async eliminarItem(carritoId: string, productoId: number): Promise<boolean> {
    const resultado = await this.cliente.query(
      'DELETE FROM public.items_carrito WHERE carrito_id = $1 AND producto_id = $2',
      [carritoId, productoId]
    )
    return resultado.rowCount === 1
  }

  async vaciar(carritoId: string): Promise<void> {
    await this.cliente.query('DELETE FROM public.items_carrito WHERE carrito_id = $1', [carritoId])
  }

  async listarItems(carritoId: string, bloquearProductos = false): Promise<ItemConProducto[]> {
    const resultado = await this.cliente.query<Producto & Pick<ItemCarrito, 'cantidad'>>(
      `SELECT ${columnasProducto}, item.cantidad
       FROM public.items_carrito AS item
       JOIN public.productos AS producto ON producto.id = item.producto_id
       WHERE item.carrito_id = $1
       ORDER BY producto.id
       ${bloquearProductos ? 'FOR UPDATE OF producto' : ''}`,
      [carritoId]
    )
    return resultado.rows.map(({ cantidad, ...producto }) => ({ producto, cantidad }))
  }
}

export class CarritoRepository {
  constructor(private readonly pool: Pool) {}

  enTransaccion<T>(operacion: (carrito: CarritoTransaccion) => Promise<T>): Promise<T> {
    return enTransaccion(this.pool, cliente => operacion(new CarritoTransaccion(cliente)))
  }
}
