import { ItemCarritoNoEncontradoError, ProductoNoEncontradoError, StockInsuficienteError, TokenInvalidoError } from '../errors.js'
import type { CarritoRepository, CarritoTransaccion } from '../repositories/CarritoRepository.js'

type ActualizarCarrito = (carrito: CarritoTransaccion, id: string) => Promise<void>

export class CarritoService {
  constructor(private readonly repositorio: CarritoRepository) {}

  obtener(usuarioId: number) {
    return this.conCarrito(usuarioId)
  }

  agregar(usuarioId: number, productoId: number, cantidad: number) {
    return this.conCarrito(usuarioId, async (carrito, id) => {
      const stock = await carrito.consultarStock(productoId)
      if (stock === undefined) throw new ProductoNoEncontradoError(productoId)

      const anterior = await carrito.buscarCantidad(id, productoId) ?? 0
      const nuevaCantidad = anterior + cantidad
      if (nuevaCantidad > stock) throw new StockInsuficienteError()

      await carrito.guardarCantidad(id, productoId, nuevaCantidad)
    })
  }

  cambiarCantidad(usuarioId: number, productoId: number, cantidad: number) {
    return this.conCarrito(usuarioId, async (carrito, id) => {
      const stock = await carrito.consultarStock(productoId)
      const anterior = await carrito.buscarCantidad(id, productoId)
      if (stock === undefined || anterior === undefined) throw new ItemCarritoNoEncontradoError()
      if (cantidad > stock) throw new StockInsuficienteError()

      await carrito.guardarCantidad(id, productoId, cantidad)
    })
  }

  quitar(usuarioId: number, productoId: number) {
    return this.conCarrito(usuarioId, async (carrito, id) => {
      if (!await carrito.eliminarItem(id, productoId)) throw new ItemCarritoNoEncontradoError()
    })
  }

  vaciar(usuarioId: number) {
    return this.conCarrito(usuarioId, (carrito, id) => carrito.vaciar(id))
  }

  private conCarrito(usuarioId: number, actualizar?: ActualizarCarrito) {
    return this.repositorio.enTransaccion(async carrito => {
      const id = await carrito.bloquearCarrito(usuarioId)
      if (id === undefined) throw new TokenInvalidoError()
      if (actualizar) await actualizar(carrito, id)
      const items = (await carrito.listarItems(id)).map(({ producto, cantidad }) => ({
        producto,
        cantidad,
        subtotalCentavos: BigInt(producto.precioCentavos) * BigInt(cantidad),
      }))
      const totalCentavos = items.reduce((total, item) => total + item.subtotalCentavos, 0n)
      return { items, totalCentavos }
    })
  }
}
