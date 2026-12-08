import { mapearCarritoADTO } from '../utils/carritoDTOs.js'
import { validarAgregarItem, validarCambioCantidad } from '../validators/carritoValidator.js'
import { validarId } from '../validators/catalogoValidator.js'

// req.usuarioId lo deja el middleware autenticar: cada usuario tiene un único carrito.
export default class CarritoController {
  constructor(carrito) {
    this.carrito = carrito
  }

  async obtenerCarrito(req, res) {
    this.responder(res, await this.carrito.obtener(req.usuarioId))
  }

  async agregarItem(req, res) {
    const { productoId, cantidad } = validarAgregarItem(req.body)
    this.responder(res, await this.carrito.agregar(req.usuarioId, productoId, cantidad))
  }

  async cambiarCantidad(req, res) {
    const productoId = validarId(req.params.productoId, 'productoId')
    const cantidad = validarCambioCantidad(req.body)
    this.responder(res, await this.carrito.cambiarCantidad(req.usuarioId, productoId, cantidad))
  }

  async quitarItem(req, res) {
    const productoId = validarId(req.params.productoId, 'productoId')
    this.responder(res, await this.carrito.quitar(req.usuarioId, productoId))
  }

  async vaciar(req, res) {
    this.responder(res, await this.carrito.vaciar(req.usuarioId))
  }

  responder(res, resultado) {
    res.set('Cache-Control', 'no-store').json(mapearCarritoADTO(resultado))
  }
}
