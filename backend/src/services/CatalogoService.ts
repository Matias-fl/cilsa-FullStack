import { ProductoNoEncontradoError } from '../errors.js'
import type { Categoria, Producto } from '../model.js'
import type { CategoriaRepository } from '../repositories/CategoriaRepository.js'
import type {
  FiltrosCatalogo,
  FiltrosDisponibles,
  OrdenCatalogo,
  PaginaProductos,
  Paginacion,
  ProductoRepository,
} from '../repositories/ProductoRepository.js'

export class CatalogoService {
  constructor(
    private readonly productos: ProductoRepository,
    private readonly categorias: CategoriaRepository
  ) {}

  async listarProductos(
    filtros: FiltrosCatalogo,
    paginacion: Paginacion,
    orden?: OrdenCatalogo
  ): Promise<PaginaProductos & { filtrosDisponibles: FiltrosDisponibles }> {
    const [pagina, filtrosDisponibles] = await Promise.all([
      this.productos.listar(filtros, paginacion, orden),
      this.productos.filtrosDisponibles(filtros),
    ])
    return { ...pagina, filtrosDisponibles }
  }

  listarCategorias(): Promise<Categoria[]> {
    return this.categorias.listar()
  }

  async obtenerProducto(id: number): Promise<Producto> {
    const producto = await this.productos.buscarPorId(id)
    if (producto === undefined) {
      throw new ProductoNoEncontradoError(id)
    }
    return producto
  }
}
