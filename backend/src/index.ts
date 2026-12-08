export { crearPool } from './database/pool.js'
export { CredencialesInvalidasError, EmailEnUsoError, ProductoNoEncontradoError } from './errors.js'
export { ItemCarritoNoEncontradoError, StockInsuficienteError } from './errors.js'
export { CarritoVacioError, CompraNoEncontradaError, TokenInvalidoError } from './errors.js'
export type { Categoria, Compra, DetalleCompra, ItemCarrito, LineaCompra, Producto, Usuario } from './model.js'
export { CategoriaRepository } from './repositories/CategoriaRepository.js'
export { CarritoRepository } from './repositories/CarritoRepository.js'
export { CompraRepository } from './repositories/CompraRepository.js'
export { ProductoRepository } from './repositories/ProductoRepository.js'
export type {
  FiltrosCatalogo,
  FiltrosDisponibles,
  OrdenCatalogo,
  PaginaProductos,
  Paginacion,
  RangoPrecio,
} from './repositories/ProductoRepository.js'
export { UsuarioRepository } from './repositories/UsuarioRepository.js'
export { AuthService } from './services/AuthService.js'
export { CarritoService } from './services/CarritoService.js'
export { CatalogoService } from './services/CatalogoService.js'
export { CompraService } from './services/CompraService.js'
export { TokenService } from './services/TokenService.js'
