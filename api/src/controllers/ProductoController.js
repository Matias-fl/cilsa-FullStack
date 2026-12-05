import { mapearFiltrosDisponiblesADTO, mapearProductoADTO } from '../utils/catalogoDTOs.js'
import { validarFiltros, validarId, validarOrden, validarPaginacion } from '../validators/catalogoValidator.js'

export default class ProductoController {
  #catalogo

  constructor(catalogo) {
    this.#catalogo = catalogo
  }

  async listarProductos(req, res) {
    const filtros = validarFiltros(req.query)
    const paginacion = validarPaginacion(req.query)
    const orden = validarOrden(req.query.orden)
    const { productos, total, filtrosDisponibles } = await this.#catalogo.listarProductos(filtros, paginacion, orden)
    res.json({
      items: productos.map(mapearProductoADTO),
      pagina: paginacion.pagina,
      porPagina: paginacion.porPagina,
      total,
      totalPaginas: Math.ceil(total / paginacion.porPagina),
      filtrosDisponibles: mapearFiltrosDisponiblesADTO(filtrosDisponibles),
    })
  }

  async obtenerProducto(req, res) {
    const id = validarId(req.params.productoId, 'productoId')
    const producto = await this.#catalogo.obtenerProducto(id)
    res.json(mapearProductoADTO(producto))
  }
}
