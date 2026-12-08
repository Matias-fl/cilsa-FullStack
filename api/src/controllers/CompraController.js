import { mapearCompraADTO } from '../utils/compraDTOs.js'
import { validarId } from '../validators/catalogoValidator.js'

export default class CompraController {
  constructor(compras) {
    this.compras = compras
  }

  async listarHistorial(req, res) {
    const compras = await this.compras.listar(req.usuarioId)
    res.set('Cache-Control', 'no-store').json(compras.map(mapearCompraADTO))
  }

  async obtenerCompra(req, res) {
    const compraId = validarId(req.params.compraId, 'compraId')
    const compra = await this.compras.obtener(req.usuarioId, compraId)
    res.set('Cache-Control', 'no-store').json(mapearCompraADTO(compra))
  }

  async confirmarCompra(req, res) {
    const compra = await this.compras.confirmar(req.usuarioId)
    res.set('Cache-Control', 'no-store').status(201).json({
      ...mapearCompraADTO(compra),
      mensaje: 'Compra confirmada correctamente.',
    })
  }
}
