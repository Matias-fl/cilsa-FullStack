import { CarritoVacioError, CompraNoEncontradaError, StockInsuficienteError, TokenInvalidoError } from '../errors.js'
import type { Compra, LineaCompra } from '../model.js'
import type { CompraRepository } from '../repositories/CompraRepository.js'

export class CompraService {
  constructor(private readonly repositorio: CompraRepository) {}

  listar(usuarioId: number): Promise<Compra[]> {
    return this.repositorio.listarPorUsuario(usuarioId)
  }

  async obtener(usuarioId: number, compraId: number): Promise<Compra> {
    const compra = await this.repositorio.buscarPorId(usuarioId, compraId)
    if (compra === undefined) throw new CompraNoEncontradaError(compraId)
    return compra
  }

  confirmar(usuarioId: number): Promise<Compra> {
    return this.repositorio.enTransaccion(async (carrito, compras) => {
      const carritoId = await carrito.bloquearCarrito(usuarioId)
      if (carritoId === undefined) throw new TokenInvalidoError()
      const items = await carrito.listarItems(carritoId, true)
      if (!items.length) throw new CarritoVacioError()
      if (items.some(({ producto, cantidad }) => cantidad > producto.stock)) {
        throw new StockInsuficienteError('El stock disponible ya no alcanza para confirmar la compra.')
      }

      const detalles: LineaCompra[] = items.map(({ producto, cantidad }) => ({
        productoId: producto.id,
        nombre: producto.nombre,
        imagenUrl: producto.imagenUrl,
        cantidad,
        precioUnitarioCentavos: producto.precioCentavos,
        subtotalCentavos: BigInt(producto.precioCentavos) * BigInt(cantidad),
      }))
      const total = detalles.reduce((suma, detalle) => suma + detalle.subtotalCentavos, 0n)

      const compra = await compras.guardar(carritoId, usuarioId, total, detalles)
      await compras.descontarStock(detalles)
      await carrito.vaciar(carritoId)
      return compra
    })
  }
}
