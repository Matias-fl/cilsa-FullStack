import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { validarLogin, validarRegistro } from '../src/validators/authValidator.js'
import { validarAgregarItem, validarCambioCantidad } from '../src/validators/carritoValidator.js'
import { validarFiltros, validarId, validarOrden, validarPaginacion } from '../src/validators/catalogoValidator.js'
import { DatosInvalidosError } from '../src/validators/datosInvalidosError.js'

const invalido = fn => assert.throws(fn, DatosInvalidosError)

describe('authValidator', () => {
  it('acepta y normaliza un login válido', () => {
    assert.deepEqual(validarLogin({ email: '  ana@mail.com ', password: 'x' }), { email: 'ana@mail.com', password: 'x' })
  })

  it('rechaza emails y contraseñas inválidos', () => {
    invalido(() => validarLogin(undefined))
    invalido(() => validarLogin({ email: 'sin-arroba', password: 'x' }))
    invalido(() => validarLogin({ email: `${'a'.repeat(250)}@m.com`, password: 'x' }))
    invalido(() => validarLogin({ email: 'a@m.com', password: '' }))
    invalido(() => validarLogin({ email: 'a@m.com', password: 123 }))
    invalido(() => validarLogin({ email: 'a@m.com', password: 'x'.repeat(129) }))
  })

  it('valida el registro: nombre, largo mínimo de contraseña e imagen', () => {
    const base = { email: 'a@m.com', password: '12345678', name: ' Ana ' }
    assert.deepEqual(validarRegistro(base), { email: 'a@m.com', password: '12345678', nombre: 'Ana', imagenUrl: null })
    assert.equal(validarRegistro({ ...base, image: 'https://x.com/a.png' }).imagenUrl, 'https://x.com/a.png')
    invalido(() => validarRegistro({ ...base, password: '1234567' }))
    invalido(() => validarRegistro({ ...base, name: '   ' }))
    invalido(() => validarRegistro({ ...base, name: 'a'.repeat(101) }))
    invalido(() => validarRegistro({ ...base, image: 'javascript:alert(1)' }))
    invalido(() => validarRegistro({ ...base, image: 'no es url' }))
  })
})

describe('carritoValidator', () => {
  it('acepta un item válido', () => {
    assert.deepEqual(validarAgregarItem({ productoId: 1, cantidad: 2 }), { productoId: 1, cantidad: 2 })
    assert.equal(validarCambioCantidad({ cantidad: 3 }), 3)
  })

  it('rechaza cuerpos y valores inválidos', () => {
    invalido(() => validarAgregarItem(null))
    invalido(() => validarAgregarItem([]))
    invalido(() => validarAgregarItem({ productoId: 1, cantidad: 1, extra: true }))
    invalido(() => validarAgregarItem({ productoId: '1', cantidad: 1 }))
    invalido(() => validarAgregarItem({ productoId: 1, cantidad: 0 }))
    invalido(() => validarAgregarItem({ productoId: 1, cantidad: 1.5 }))
    invalido(() => validarCambioCantidad({ cantidad: 2 ** 31 }))
  })
})

describe('catalogoValidator', () => {
  it('validarId solo acepta dígitos dentro de 32 bits', () => {
    assert.equal(validarId('42', 'id'), 42)
    for (const valor of ['0', '-1', '1.5', 'abc', '2147483648', ' 1', undefined]) {
      invalido(() => validarId(valor, 'id'))
    }
  })

  it('validarFiltros aplica valores por defecto y valida rangos', () => {
    assert.deepEqual(validarFiltros({}), {
      q: undefined, categoriaId: undefined, precioMinCentavos: undefined, precioMaxCentavos: undefined, conStock: false,
    })
    assert.deepEqual(validarFiltros({ q: ' mate ', categoriaId: '3', precioMinCentavos: '0', precioMaxCentavos: '500', conStock: 'true' }), {
      q: 'mate', categoriaId: 3, precioMinCentavos: 0, precioMaxCentavos: 500, conStock: true,
    })
    invalido(() => validarFiltros({ q: '  ' }))
    invalido(() => validarFiltros({ conStock: 'si' }))
    invalido(() => validarFiltros({ precioMinCentavos: '-5' }))
    invalido(() => validarFiltros({ precioMinCentavos: '10', precioMaxCentavos: '5' }))
  })

  it('validarOrden y validarPaginacion', () => {
    assert.equal(validarOrden(undefined), 'relevancia')
    assert.equal(validarOrden('menor-precio'), 'menor-precio')
    invalido(() => validarOrden('random'))
    assert.deepEqual(validarPaginacion({}), { pagina: 1, porPagina: 24 })
    assert.deepEqual(validarPaginacion({ pagina: '2', porPagina: '100' }), { pagina: 2, porPagina: 100 })
    invalido(() => validarPaginacion({ porPagina: '101' }))
    invalido(() => validarPaginacion({ pagina: '0' }))
  })
})
