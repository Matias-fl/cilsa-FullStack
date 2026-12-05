import { CarritoVacioError, CompraNoEncontradaError, StockInsuficienteError } from '../errors.js'
import type { Compra, LineaCompra } from '../model.js'
import type { CompraRepository } from '../repositories/CompraRepository.js'

export class CompraService {
  constructor(private readonly repositorio: CompraRepository) {}

  async listar(sesionId?: string): Promise<Compra[]> {
    return sesionId ? this.repositorio.listarPorCarrito(sesionId) : []
  }

  async obtener(sesionId: string | undefined, compraId: number): Promise<Compra> {
    const compra = sesionId ? await this.repositorio.buscarPorId(sesionId, compraId) : undefined
    if (compra === undefined) throw new CompraNoEncontradaError(compraId)
    return compra
  }

  async confirmar(sesionId?: string): Promise<Compra> {
    if (!sesionId) throw new CarritoVacioError()

    return this.repositorio.enTransaccion(async (carrito, compras) => {
      if (!await carrito.bloquearSesionVigente(sesionId)) throw new CarritoVacioError()
      const items = await carrito.listarItems(sesionId, true)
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

      const compra = await compras.guardar(sesionId, total, detalles)
      await compras.descontarStock(detalles)
      await carrito.vaciar(sesionId)
      return compra
    })
  }
}
