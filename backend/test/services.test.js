import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { describe, it } from 'node:test'
import {
  AuthService,
  CarritoService,
  CarritoVacioError,
  CatalogoService,
  CompraNoEncontradaError,
  CompraService,
  CredencialesInvalidasError,
  EmailEnUsoError,
  ItemCarritoNoEncontradoError,
  ProductoNoEncontradoError,
  StockInsuficienteError,
  TokenInvalidoError,
  TokenService,
} from '../dist/index.js'
import { enTransaccion } from '../dist/database/enTransaccion.js'

const producto = (id, precioCentavos, stock) => ({
  id, codigo: `P${id}`, vendedorId: 1, vendedorNombre: 'Vendedor', nombre: `Producto ${id}`,
  descripcion: '', categoriaId: null, imagenUrl: null, precioCentavos, stock,
})

// Carrito en memoria con la misma interfaz que CarritoTransaccion.
function crearCarritoFalso(productos = [producto(1, 1000, 5), producto(2, 250, 1)]) {
  const items = new Map() // `${carritoId}:${productoId}` -> cantidad
  const clave = (c, p) => `${c}:${p}`
  const carrito = {
    items, productos,
    // El usuario 404 no existe: simula un token de una base recreada.
    async bloquearCarrito(usuarioId) { return usuarioId === 404 ? undefined : `c${usuarioId}` },
    async buscarCantidad(c, p) { return items.get(clave(c, p)) },
    async consultarStock(p) { return productos.find(x => x.id === p)?.stock },
    async guardarCantidad(c, p, cantidad) { items.set(clave(c, p), cantidad) },
    async eliminarItem(c, p) { return items.delete(clave(c, p)) },
    async vaciar(c) { for (const k of [...items.keys()]) if (k.startsWith(`${c}:`)) items.delete(k) },
    async listarItems(c) {
      return productos
        .filter(p => items.has(clave(c, p.id)))
        .map(p => ({ producto: p, cantidad: items.get(clave(c, p.id)) }))
    },
  }
  return carrito
}

describe('AuthService', () => {
  function repoUsuarios() {
    const usuarios = []
    return {
      usuarios,
      async crear({ nombre, email, imagenUrl, passwordHash }) {
        if (usuarios.some(u => u.email === email)) return undefined
        const u = { id: usuarios.length + 1, nombre, email, imagenUrl, passwordHash }
        usuarios.push(u)
        return { id: u.id, nombre, email, imagenUrl }
      },
      async buscarPorEmail(email) { return usuarios.find(u => u.email === email) },
    }
  }
  const datos = { nombre: 'Ana', email: 'ana@mail.com', imagenUrl: null, password: 'secreto123' }

  it('registra guardando un hash y permite iniciar sesión', async () => {
    const repo = repoUsuarios()
    const auth = new AuthService(repo)
    const usuario = await auth.registrar(datos)
    assert.deepEqual(usuario, { id: 1, nombre: 'Ana', email: 'ana@mail.com', imagenUrl: null })
    assert.match(repo.usuarios[0].passwordHash, /^[0-9a-f]{32}:[0-9a-f]{64}$/)
    assert.ok(!repo.usuarios[0].passwordHash.includes(datos.password))

    const sesion = await auth.iniciarSesion({ email: datos.email, password: datos.password })
    assert.deepEqual(sesion, usuario)
    assert.equal('passwordHash' in sesion, false)
  })

  it('rechaza un email ya registrado', async () => {
    const auth = new AuthService(repoUsuarios())
    await auth.registrar(datos)
    await assert.rejects(auth.registrar(datos), EmailEnUsoError)
  })

  it('rechaza contraseña incorrecta, email inexistente y cuentas sin credenciales', async () => {
    const repo = repoUsuarios()
    const auth = new AuthService(repo)
    await auth.registrar(datos)
    await assert.rejects(auth.iniciarSesion({ email: datos.email, password: 'otra-clave' }), CredencialesInvalidasError)
    await assert.rejects(auth.iniciarSesion({ email: 'nadie@mail.com', password: 'x' }), CredencialesInvalidasError)
    repo.usuarios.push({ id: 9, nombre: 'Seed', email: 'seed@mail.com', imagenUrl: null, passwordHash: null })
    await assert.rejects(auth.iniciarSesion({ email: 'seed@mail.com', password: 'x' }), CredencialesInvalidasError)
  })
})

describe('TokenService', () => {
  const secreto = 'x'.repeat(32)

  it('exige un secreto de al menos 32 bytes', () => {
    assert.throws(() => new TokenService(undefined))
    assert.throws(() => new TokenService('corto'))
  })

  it('genera un JWT HS256 válido firmado con el secreto', () => {
    const token = new TokenService(secreto).generarToken(7)
    const [cabecera, contenido, firma] = token.split('.')
    assert.deepEqual(JSON.parse(Buffer.from(cabecera, 'base64url')), { alg: 'HS256', typ: 'JWT' })
    const payload = JSON.parse(Buffer.from(contenido, 'base64url'))
    assert.equal(payload.sub, '7')
    assert.equal(payload.iss, 'cilsa-api')
    assert.equal(payload.exp - payload.iat, 3600)
    assert.equal(firma, createHmac('sha256', secreto).update(`${cabecera}.${contenido}`).digest('base64url'))
  })

  it('verifica el token y devuelve el ID del usuario', () => {
    const tokens = new TokenService(secreto)
    assert.equal(tokens.verificarToken(tokens.generarToken(7)), 7)
  })

  it('rechaza tokens ausentes, ajenos, alterados, vencidos o sin firma', () => {
    const tokens = new TokenService(secreto)
    const token = tokens.generarToken(7)
    const [cabecera, , firma] = token.split('.')
    const b64 = objeto => Buffer.from(JSON.stringify(objeto)).toString('base64url')
    const ahora = Math.floor(Date.now() / 1000)
    const firmar = contenido => `${cabecera}.${contenido}.${createHmac('sha256', secreto).update(`${cabecera}.${contenido}`).digest('base64url')}`
    for (const malo of [
      undefined,
      '',
      'basura',
      new TokenService('y'.repeat(32)).generarToken(7),
      `${cabecera}.${b64({ sub: '1', iss: 'cilsa-api', iat: ahora, exp: ahora + 3600 })}.${firma}`,
      firmar(b64({ sub: '7', iss: 'cilsa-api', iat: ahora - 7200, exp: ahora - 3600 })),
      firmar(b64({ sub: '7', iss: 'otra-api', iat: ahora, exp: ahora + 3600 })),
      firmar(b64({ sub: 'x', iss: 'cilsa-api', iat: ahora, exp: ahora + 3600 })),
      `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: '7', iss: 'cilsa-api', iat: ahora, exp: ahora + 3600 })}.`,
    ]) assert.throws(() => tokens.verificarToken(malo), TokenInvalidoError, String(malo))
  })
})

describe('CatalogoService', () => {
  it('combina página y filtros disponibles', async () => {
    const productos = {
      async listar() { return { productos: [producto(1, 1, 1)], total: 1 } },
      async filtrosDisponibles() { return { categorias: [], precios: [], conStock: 1 } },
    }
    const resultado = await new CatalogoService(productos, {}).listarProductos({}, { pagina: 1, porPagina: 24 })
    assert.equal(resultado.total, 1)
    assert.deepEqual(resultado.filtrosDisponibles, { categorias: [], precios: [], conStock: 1 })
  })

  it('lanza ProductoNoEncontradoError si el producto no existe', async () => {
    const catalogo = new CatalogoService({ async buscarPorId() { return undefined } }, {})
    await assert.rejects(catalogo.obtenerProducto(99), ProductoNoEncontradoError)
  })
})

describe('CarritoService', () => {
  function crear() {
    const carrito = crearCarritoFalso()
    const service = new CarritoService({ enTransaccion: fn => fn(carrito) })
    return { carrito, service }
  }

  it('devuelve el carrito del usuario, vacío al principio', async () => {
    const { service } = crear()
    const resultado = await service.obtener(9)
    assert.deepEqual(resultado, { items: [], totalCentavos: 0n })
  })

  it('cada usuario tiene su propio carrito', async () => {
    const { service } = crear()
    await service.agregar(9, 1, 2)
    assert.equal((await service.obtener(9)).items.length, 1)
    assert.deepEqual((await service.obtener(10)).items, [])
  })

  it('agrega acumulando cantidades y calcula subtotales y total', async () => {
    const { service } = crear()
    await service.agregar(9, 1, 2)
    await service.agregar(9, 2, 1)
    const resultado = await service.agregar(9, 1, 1)
    assert.deepEqual(resultado.items.map(i => [i.producto.id, i.cantidad, i.subtotalCentavos]), [
      [1, 3, 3000n],
      [2, 1, 250n],
    ])
    assert.equal(resultado.totalCentavos, 3250n)
  })

  it('rechaza agregar más que el stock o un producto inexistente', async () => {
    const { service } = crear()
    await service.agregar(9, 1, 5)
    await assert.rejects(service.agregar(9, 1, 1), StockInsuficienteError)
    await assert.rejects(service.agregar(9, 99, 1), ProductoNoEncontradoError)
  })

  it('cambia la cantidad respetando el stock', async () => {
    const { service } = crear()
    await service.agregar(9, 1, 1)
    const resultado = await service.cambiarCantidad(9, 1, 4)
    assert.equal(resultado.items[0].cantidad, 4)
    await assert.rejects(service.cambiarCantidad(9, 1, 6), StockInsuficienteError)
    await assert.rejects(service.cambiarCantidad(9, 2, 1), ItemCarritoNoEncontradoError)
  })

  it('rechaza con TokenInvalidoError si el usuario del token ya no existe', async () => {
    const { service } = crear()
    await assert.rejects(service.obtener(404), TokenInvalidoError)
    await assert.rejects(service.agregar(404, 1, 1), TokenInvalidoError)
  })

  it('vacía el carrito', async () => {
    const { service } = crear()
    await service.agregar(9, 1, 1)
    await service.agregar(9, 2, 1)
    assert.deepEqual(await service.vaciar(9), { items: [], totalCentavos: 0n })
  })

  it('quita un item y falla si no estaba', async () => {
    const { service } = crear()
    await service.agregar(9, 1, 1)
    const resultado = await service.quitar(9, 1)
    assert.deepEqual(resultado.items, [])
    await assert.rejects(service.quitar(9, 1), ItemCarritoNoEncontradoError)
  })
})

describe('CompraService', () => {
  function crear(productos) {
    const carrito = crearCarritoFalso(productos)
    const guardadas = []
    const stockDescontado = []
    const compras = {
      async guardar(carritoId, usuarioId, totalCentavos, detalles) {
        const compra = { id: guardadas.length + 1, fecha: new Date(), totalCentavos, detalles }
        guardadas.push({ carritoId, usuarioId, ...compra })
        return compra
      },
      async descontarStock(detalles) { stockDescontado.push(...detalles) },
    }
    const repositorio = {
      enTransaccion: fn => fn(carrito, compras),
      async listarPorUsuario(id) { return guardadas.filter(c => c.usuarioId === id) },
      async buscarPorId(id, compraId) { return guardadas.find(c => c.usuarioId === id && c.id === compraId) },
    }
    return { carrito, service: new CompraService(repositorio), guardadas, stockDescontado }
  }

  it('confirma: guarda detalle y total, descuenta stock y vacía el carrito', async () => {
    const { carrito, service, stockDescontado } = crear()
    carrito.items.set('c9:1', 2)
    carrito.items.set('c9:2', 1)
    const compra = await service.confirmar(9)
    assert.equal(compra.totalCentavos, 2250n)
    assert.deepEqual(compra.detalles.map(d => [d.productoId, d.cantidad, d.precioUnitarioCentavos, d.subtotalCentavos]), [
      [1, 2, 1000, 2000n],
      [2, 1, 250, 250n],
    ])
    assert.equal(stockDescontado.length, 2)
    assert.equal(carrito.items.size, 0)
    assert.deepEqual(await service.listar(9), [{ carritoId: 'c9', usuarioId: 9, ...compra }])
    assert.equal((await service.obtener(9, compra.id)).id, compra.id)
  })

  it('rechaza confirmar si el usuario del token ya no existe', async () => {
    const { service } = crear()
    await assert.rejects(service.confirmar(404), TokenInvalidoError)
  })

  it('rechaza confirmar con el carrito vacío', async () => {
    const { carrito, service } = crear()
    carrito.items.set('c10:1', 1)
    await assert.rejects(service.confirmar(9), CarritoVacioError)
  })

  it('rechaza confirmar si el stock ya no alcanza y no guarda nada', async () => {
    const { carrito, service, guardadas } = crear([producto(1, 1000, 1)])
    carrito.items.set('c9:1', 2)
    await assert.rejects(service.confirmar(9), StockInsuficienteError)
    assert.equal(guardadas.length, 0)
    assert.equal(carrito.items.size, 1)
  })

  it('cada usuario ve solo sus compras', async () => {
    const { carrito, service } = crear()
    carrito.items.set('c9:1', 1)
    const compra = await service.confirmar(9)
    assert.deepEqual(await service.listar(10), [])
    await assert.rejects(service.obtener(10, compra.id), CompraNoEncontradaError)
  })
})

describe('enTransaccion', () => {
  function poolFalso({ fallaRollback = false } = {}) {
    const consultas = []
    const cliente = {
      liberado: undefined,
      async query(sql) {
        consultas.push(sql)
        if (sql === 'ROLLBACK' && fallaRollback) throw new Error('conexión rota')
      },
      release(descartar) { cliente.liberado = descartar },
    }
    return { consultas, cliente, pool: { connect: async () => cliente } }
  }

  it('hace COMMIT y libera el cliente', async () => {
    const { pool, consultas, cliente } = poolFalso()
    assert.equal(await enTransaccion(pool, async () => 42), 42)
    assert.deepEqual(consultas, ['BEGIN ISOLATION LEVEL READ COMMITTED', 'COMMIT'])
    assert.equal(cliente.liberado, false)
  })

  it('hace ROLLBACK y propaga el error', async () => {
    const { pool, consultas, cliente } = poolFalso()
    await assert.rejects(enTransaccion(pool, async () => { throw new Error('falló') }), /falló/)
    assert.deepEqual(consultas, ['BEGIN ISOLATION LEVEL READ COMMITTED', 'ROLLBACK'])
    assert.equal(cliente.liberado, false)
  })

  it('descarta el cliente si el ROLLBACK falla', async () => {
    const { pool, cliente } = poolFalso({ fallaRollback: true })
    await assert.rejects(enTransaccion(pool, async () => { throw new Error('falló') }), /falló/)
    assert.equal(cliente.liberado, true)
  })
})
