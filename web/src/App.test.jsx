import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import App from './App'
import CarritoProvider from './context/CarritoProvider'
import SesionProvider from './context/SesionProvider'
import { carrito } from './services/carrito'
import { compra, confirmarCompra } from './services/compras'

vi.mock('./services/categorias', () => ({ categorias: vi.fn(() => Promise.resolve([])) }))
vi.mock('./services/carrito', () => ({ carrito: vi.fn() }))
vi.mock('./services/compras', () => ({ confirmarCompra: vi.fn(), compra: vi.fn() }))

const producto = { id: 7, nombre: 'Mate', precioCentavos: 1000, stock: 2, imagenUrl: null }
const carritoConMate = { items: [{ producto, cantidad: 2, subtotalCentavos: 2000 }], totalCentavos: 2000 }

function iniciarSesion() {
  const usuario = { id: 1, nombre: 'Usuario Demo', email: 'demo@cilsa.com' }
  localStorage.setItem('cilsa_sesion', JSON.stringify({ usuario, token: 'token', expira: Date.now() + 3_600_000 }))
}

function mostrar(ruta) {
  return render(<MemoryRouter initialEntries={[ruta]}>
    <SesionProvider><CarritoProvider><App /></CarritoProvider></SesionProvider>
  </MemoryRouter>)
}

beforeEach(() => {
  window.scrollTo = () => {}
  // jsdom no implementa <dialog> completo.
  HTMLDialogElement.prototype.showModal ??= function () { this.open = true }
  HTMLDialogElement.prototype.close ??= function () { this.open = false }
})

afterEach(() => {
  cleanup()
  localStorage.clear()
  vi.clearAllMocks()
})

describe('rutas protegidas', () => {
  test.each(['/carrito', '/compras', '/compras/1'])('%s sin sesión manda a ingresar', async ruta => {
    mostrar(ruta)
    expect(await screen.findByRole('heading', { name: /ingres/i })).toBeTruthy()
    expect(carrito).not.toHaveBeenCalled()
  })
})

describe('carrito', () => {
  test('no deja sumar más unidades que el stock', async () => {
    iniciarSesion()
    carrito.mockResolvedValue(carritoConMate)
    mostrar('/carrito')
    const sumar = await screen.findByRole('button', { name: 'Sumar una unidad' })
    expect(sumar.disabled).toBe(true)
    expect(screen.getByRole('button', { name: 'Restar una unidad' }).disabled).toBe(false)
  })

  test('confirmar la compra vacía el carrito y lleva al comprobante', async () => {
    iniciarSesion()
    carrito.mockResolvedValue(carritoConMate)
    confirmarCompra.mockResolvedValue({ id: 42 })
    compra.mockReturnValue(new Promise(() => {}))
    mostrar('/carrito')
    expect(await screen.findByRole('link', { name: 'Carrito, 2 unidades' })).toBeTruthy()
    fireEvent.click(await screen.findByRole('button', { name: 'Confirmar compra' }))
    fireEvent.click(screen.getByRole('button', { name: 'Sí, confirmar compra' }))
    await vi.waitFor(() => expect(compra).toHaveBeenCalledWith('42', expect.anything()))
    expect(confirmarCompra).toHaveBeenCalledOnce()
    expect(screen.getByRole('link', { name: 'Carrito, 0 unidades' })).toBeTruthy()
  })
})
