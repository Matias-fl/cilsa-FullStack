import express from 'express'
import { fileURLToPath } from 'node:url'
import {
  AuthService,
  CarritoRepository,
  CarritoService,
  crearPool,
  CategoriaRepository,
  ProductoRepository,
  CatalogoService,
  CompraRepository,
  CompraService,
  TokenService,
  UsuarioRepository,
} from '../../backend/dist/index.js'
import AuthController from './controllers/AuthController.js'
import CarritoController from './controllers/CarritoController.js'
import CategoriaController from './controllers/CategoriaController.js'
import CompraController from './controllers/CompraController.js'
import ProductoController from './controllers/ProductoController.js'
import TokenController from './controllers/tokenController.js'
import { autenticar } from './middlewares/autenticar.js'
import { manejarError } from './middlewares/manejarError.js'
import authRouter from './routers/authRouter.js'
import carritoRouter from './routers/carritoRouter.js'
import categoriaRouter from './routers/categoriaRouter.js'
import compraRouter from './routers/compraRouter.js'
import productoRouter from './routers/productoRouter.js'

export default function crearApp(catalogo, auth, tokens, carrito, compras) {
  const app = express()
  const productoController = new ProductoController(catalogo)
  const categoriaController = new CategoriaController(catalogo)
  const tokenController = new TokenController(tokens)
  const authController = new AuthController(auth, tokenController)
  const carritoController = new CarritoController(carrito)
  const compraController = new CompraController(compras)

  app.use('/api/productos', productoRouter(productoController))
  app.use('/api/categorias', categoriaRouter(categoriaController))
  app.use('/api/carrito', carritoRouter(carritoController, autenticar(tokens)))
  app.use('/api/compras', compraRouter(compraController, autenticar(tokens)))
  app.use('/api', authRouter(authController))
  app.use('/api', (_req, res) => res.status(404).json({ codigo: 'RUTA_NO_ENCONTRADA', mensaje: 'La ruta no existe.' }))

  // Sirve la web compilada desde el mismo origen: así no hace falta CORS.
  const web = fileURLToPath(new URL('../../web/dist', import.meta.url))
  app.use(express.static(web))
  app.get('/{*ruta}', (_req, res, next) => res.sendFile('index.html', { root: web }, error => error && next()))
  app.use(manejarError)

  return app
}

if (import.meta.main) {
  const tokens = new TokenService(process.env.JWT_SECRET)
  const pool = crearPool()
  const catalogo = new CatalogoService(
    new ProductoRepository(pool),
    new CategoriaRepository(pool)
  )
  const auth = new AuthService(new UsuarioRepository(pool))
  const carrito = new CarritoService(new CarritoRepository(pool))
  const compras = new CompraService(new CompraRepository(pool))
  const puerto = process.env.PORT || 3000
  const servidor = crearApp(catalogo, auth, tokens, carrito, compras).listen(puerto, () => {
    console.log(`API disponible en http://localhost:${servidor.address().port}/api`)
  })
}
