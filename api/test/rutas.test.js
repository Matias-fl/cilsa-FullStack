import assert from 'node:assert/strict'
import { after, before, beforeEach, describe, it } from 'node:test'
import {
  CarritoVacioError,
  CompraNoEncontradaError,
  CredencialesInvalidasError,
  EmailEnUsoError,
  ItemCarritoNoEncontradoError,
  ProductoNoEncontradoError,
  StockInsuficienteError,
} from '../../backend/dist/index.js'
import crearApp from '../src/app.js'

const producto = {
  id: 1, codigo: 'P1', vendedorId: 1, vendedorNombre: 'V', nombre: 'Mate', descripcion: 'd',
  categoriaId: 2, imagenUrl: null, precioCentavos: 1500, stock: 3,
}
const sesion = '11111111-1111-4111-8111-111111111111'
const cookieSesion = { Cookie: `cilsa_carrito=${sesion}` }
const carritoConItem = { items: [{ producto, cantidad: 2, subtotalCentavos: 3000n }], totalCentavos: 3000n }

// Cada test reemplaza los métodos que necesita; las llamadas quedan registradas.
let llamadas
let servicios
function falso(metodos) {
  return new Proxy({}, {
    get: (_, nombre) => async (...args) => {
      llamadas.push([nombre, ...args])
      const impl = metodos[nombre]
      if (!impl) throw new Error(`método no esperado: ${String(nombre)}`)
      return impl(...args)
    },
  })
}

let servidor
let base
before(async () => {
  const delegar = clave => new Proxy({}, { get: (_, n) => (...a) => servicios[clave][n](...a) })
  const tokens = { generarToken: id => `token-${id}` }
  const app = crearApp(delegar('catalogo'), delegar('auth'), tokens, delegar('carrito'), delegar('compras'))
  servidor = app.listen(0)
  await new Promise(r => servidor.once('listening', r))
  base = `http://127.0.0.1:${servidor.address().port}/api`
})
after(() => servidor.close())
beforeEach(() => {
  llamadas = []
  servicios = { catalogo: falso({}), auth: falso({}), carrito: falso({}), compras: falso({}) }
})

const pedir = (ruta, { method = 'GET', body, headers = {} } = {}) => fetch(base + ruta, {
  method,
  headers: body === undefined ? headers : { 'Content-Type': 'application/json', ...headers },
  body: typeof body === 'string' || body === undefined ? body : JSON.stringify(body),
})

async function esperar(respuesta, estado, codigo) {
  assert.equal(respuesta.status, estado)
  const json = await respuesta.json()
  if (codigo) assert.equal(json.codigo, codigo)
  return json
}

describe('rutas desconocidas', () => {
  it('responden 404 en JSON dentro de /api', async () => {
    await esperar(await pedir('/inexistente'), 404, 'RUTA_NO_ENCONTRADA')
    await esperar(await pedir('/carrito/items', { method: 'PUT' }), 404, 'RUTA_NO_ENCONTRADA')
  })
})

describe('productos y categorías', () => {
  it('GET /productos pagina y mapea', async () => {
    servicios.catalogo = falso({
      listarProductos: () => ({ productos: [producto], total: 25, filtrosDisponibles: { categorias: [], precios: [], conStock: 1 } }),
    })
    const json = await esperar(await pedir('/productos?pagina=2&porPagina=10&orden=mayor-precio&q=mate'), 200)
    assert.deepEqual(json.items, [producto])
    assert.equal(json.totalPaginas, 3)
    assert.deepEqual(llamadas[0].slice(1), [
      { q: 'mate', categoriaId: undefined, precioMinCentavos: undefined, precioMaxCentavos: undefined, conStock: false },
      { pagina: 2, porPagina: 10 },
      'mayor-precio',
    ])
  })

  it('GET /productos con filtros inválidos responde 400', async () => {
    await esperar(await pedir('/productos?porPagina=500'), 400, 'DATOS_INVALIDOS')
    assert.equal(llamadas.length, 0)
  })

  it('GET /productos/:id responde 200, 400 y 404', async () => {
    servicios.catalogo = falso({ obtenerProducto: id => { if (id === 1) return producto; throw new ProductoNoEncontradoError(id) } })
    assert.deepEqual(await esperar(await pedir('/productos/1'), 200), producto)
    await esperar(await pedir('/productos/abc'), 400, 'DATOS_INVALIDOS')
    await esperar(await pedir('/productos/9'), 404, 'PRODUCTO_NO_ENCONTRADO')
  })

  it('GET /categorias', async () => {
    servicios.catalogo = falso({ listarCategorias: () => [{ id: 1, nombre: 'Hogar', extra: 'x' }] })
    assert.deepEqual(await esperar(await pedir('/categorias'), 200), [{ id: 1, nombre: 'Hogar' }])
  })
})

describe('auth', () => {
  const usuario = { id: 5, nombre: 'Ana', email: 'ana@mail.com', imagenUrl: null }

  it('POST /register responde 201 con token', async () => {
    servicios.auth = falso({ registrar: () => usuario })
    const r = await pedir('/register', { method: 'POST', body: { name: 'Ana', email: 'ana@mail.com', password: '12345678' } })
    assert.equal(r.headers.get('authorization'), 'Bearer token-5')
    assert.equal(r.headers.get('cache-control'), 'no-store')
    assert.deepEqual(await esperar(r, 201), { id: 5, name: 'Ana', email: 'ana@mail.com', image: null })
  })

  it('POST /register con email en uso responde 409', async () => {
    servicios.auth = falso({ registrar: () => { throw new EmailEnUsoError() } })
    const r = await pedir('/register', { method: 'POST', body: { name: 'Ana', email: 'ana@mail.com', password: '12345678' } })
    await esperar(r, 409, 'EMAIL_EN_USO')
  })

  it('POST /login responde 200 o 401', async () => {
    servicios.auth = falso({ iniciarSesion: ({ password }) => { if (password === 'ok') return usuario; throw new CredencialesInvalidasError() } })
    await esperar(await pedir('/login', { method: 'POST', body: { email: 'ana@mail.com', password: 'ok' } }), 200)
    const r = await pedir('/login', { method: 'POST', body: { email: 'ana@mail.com', password: 'mal' } })
    assert.match(r.headers.get('www-authenticate'), /^Bearer/)
    await esperar(r, 401, 'CREDENCIALES_INVALIDAS')
  })

  it('rechaza JSON mal formado, cuerpo enorme y datos inválidos', async () => {
    await esperar(await pedir('/login', { method: 'POST', body: '{mal' }), 400, 'DATOS_INVALIDOS')
    await esperar(await pedir('/login', { method: 'POST', body: { email: 'a@m.com', password: 'x'.repeat(40000) } }), 413, 'CUERPO_DEMASIADO_GRANDE')
    await esperar(await pedir('/register', { method: 'POST', body: { email: 'a@m.com', password: 'corta', name: 'A' } }), 400, 'DATOS_INVALIDOS')
    assert.equal(llamadas.length, 0)
  })
})

describe('carrito', () => {
  it('GET /carrito sin cookie crea sesión y setea cookie httpOnly', async () => {
    const expiraEn = new Date(Date.now() + 60_000)
    servicios.carrito = falso({ obtener: () => ({ sesionNueva: { id: sesion, expiraEn }, items: [], totalCentavos: 0n }) })
    const r = await pedir('/carrito')
    const cookie = r.headers.get('set-cookie')
    assert.match(cookie, new RegExp(`^cilsa_carrito=${sesion}`))
    assert.match(cookie, /HttpOnly/)
    assert.match(cookie, /Path=\/api/)
    assert.match(cookie, /SameSite=Lax/)
    assert.equal(r.headers.get('cache-control'), 'no-store')
    assert.deepEqual(await esperar(r, 200), { items: [], totalCentavos: 0 })
    assert.equal(llamadas[0][1], undefined)
  })

  it('lee la cookie válida e ignora una con formato inválido', async () => {
    servicios.carrito = falso({ obtener: () => carritoConItem })
    const r = await pedir('/carrito', { headers: cookieSesion })
    assert.equal(r.headers.get('set-cookie'), null)
    const json = await esperar(r, 200)
    assert.equal(json.totalCentavos, 3000)
    assert.equal(json.items[0].subtotalCentavos, 3000)
    await pedir('/carrito', { headers: { Cookie: 'cilsa_carrito=../../etc' } })
    assert.deepEqual(llamadas.map(l => l[1]), [sesion, undefined])
  })

  it('serializa totales bigint sin perder precisión', async () => {
    const enorme = 2n ** 60n + 1n
    servicios.carrito = falso({ obtener: () => ({ items: [], totalCentavos: enorme }) })
    const texto = await (await pedir('/carrito', { headers: cookieSesion })).text()
    assert.ok(texto.includes(`"totalCentavos":${enorme}`))
  })

  it('POST /carrito/items valida y delega', async () => {
    servicios.carrito = falso({ agregar: () => carritoConItem })
    await esperar(await pedir('/carrito/items', { method: 'POST', body: { productoId: 1, cantidad: 2 }, headers: cookieSesion }), 200)
    assert.deepEqual(llamadas[0], ['agregar', sesion, 1, 2])
    await esperar(await pedir('/carrito/items', { method: 'POST', body: { productoId: 1, cantidad: -1 } }), 400, 'DATOS_INVALIDOS')
  })

  it('mapea errores del carrito a 404 y 409', async () => {
    servicios.carrito = falso({
      agregar: () => { throw new StockInsuficienteError() },
      cambiarCantidad: () => { throw new ItemCarritoNoEncontradoError() },
      quitar: () => { throw new ItemCarritoNoEncontradoError() },
    })
    await esperar(await pedir('/carrito/items', { method: 'POST', body: { productoId: 1, cantidad: 9 } }), 409, 'STOCK_INSUFICIENTE')
    await esperar(await pedir('/carrito/items/1', { method: 'PATCH', body: { cantidad: 2 } }), 404, 'ITEM_NO_ENCONTRADO')
    await esperar(await pedir('/carrito/items/1', { method: 'DELETE' }), 404, 'ITEM_NO_ENCONTRADO')
  })

  it('DELETE /carrito vacía el carrito de la sesión', async () => {
    servicios.carrito = falso({ vaciar: () => ({ items: [], totalCentavos: 0n }) })
    const json = await esperar(await pedir('/carrito', { method: 'DELETE', headers: cookieSesion }), 200)
    assert.deepEqual(json.items, [])
    assert.deepEqual(llamadas, [['vaciar', sesion]])
  })

  it('PATCH y DELETE /carrito/items/:id delegan con el id parseado', async () => {
    servicios.carrito = falso({ cambiarCantidad: () => carritoConItem, quitar: () => carritoConItem })
    await esperar(await pedir('/carrito/items/1', { method: 'PATCH', body: { cantidad: 3 }, headers: cookieSesion }), 200)
    await esperar(await pedir('/carrito/items/1', { method: 'DELETE', headers: cookieSesion }), 200)
    assert.deepEqual(llamadas, [['cambiarCantidad', sesion, 1, 3], ['quitar', sesion, 1]])
    await esperar(await pedir('/carrito/items/x', { method: 'DELETE' }), 400, 'DATOS_INVALIDOS')
  })
})

describe('compras', () => {
  const compra = {
    id: 3, fecha: new Date('2026-01-02T03:04:05Z'), totalCentavos: 3000n,
    detalles: [{ productoId: 1, nombre: 'Mate', imagenUrl: null, cantidad: 2, precioUnitarioCentavos: 1500, subtotalCentavos: 3000n }],
  }
  const compraDTO = {
    id: 3, fecha: '2026-01-02T03:04:05.000Z', totalCentavos: 3000,
    detalles: [{ productoId: 1, nombre: 'Mate', imagenUrl: null, cantidad: 2, precioUnitarioCentavos: 1500, subtotalCentavos: 3000 }],
  }

  it('POST /compras confirma y responde 201', async () => {
    servicios.compras = falso({ confirmar: () => compra })
    const json = await esperar(await pedir('/compras', { method: 'POST', headers: cookieSesion }), 201)
    assert.deepEqual(json, { ...compraDTO, mensaje: 'Compra confirmada correctamente.' })
    assert.deepEqual(llamadas[0], ['confirmar', sesion])
  })

  it('POST /compras con carrito vacío o sin stock responde 409', async () => {
    servicios.compras = falso({ confirmar: s => { throw s ? new StockInsuficienteError() : new CarritoVacioError() } })
    await esperar(await pedir('/compras', { method: 'POST' }), 409, 'CARRITO_VACIO')
    await esperar(await pedir('/compras', { method: 'POST', headers: cookieSesion }), 409, 'STOCK_INSUFICIENTE')
  })

  it('GET /compras y /compras/:id', async () => {
    servicios.compras = falso({
      listar: () => [compra],
      obtener: (_, id) => { if (id === 3) return compra; throw new CompraNoEncontradaError(id) },
    })
    assert.deepEqual(await esperar(await pedir('/compras', { headers: cookieSesion }), 200), [compraDTO])
    assert.deepEqual(await esperar(await pedir('/compras/3', { headers: cookieSesion }), 200), compraDTO)
    await esperar(await pedir('/compras/4', { headers: cookieSesion }), 404, 'COMPRA_NO_ENCONTRADA')
    await esperar(await pedir('/compras/0'), 400, 'DATOS_INVALIDOS')
  })
})

describe('errores inesperados', () => {
  it('responden 500 sin filtrar detalles internos', async (t) => {
    t.mock.method(console, 'error', () => {})
    servicios.catalogo = falso({ listarCategorias: () => { throw new Error('password=secreta') } })
    const json = await esperar(await pedir('/categorias'), 500, 'ERROR_INTERNO')
    assert.ok(!JSON.stringify(json).includes('secreta'))
  })
})
