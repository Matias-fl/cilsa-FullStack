import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSesion } from '../hooks/useSesion'
import { agregarItem, cambiarCantidad, carrito as obtenerCarrito, quitarItem, vaciarCarrito } from '../services/carrito'
import { CarritoContexto } from './carritoContexto'

export default function CarritoProvider({ children }) {
  const { usuario } = useSesion()
  const usuarioId = usuario?.id ?? null
  // Cada dato guarda de qué usuario es: al salir o cambiar de cuenta no se muestra el carrito anterior.
  const [estado, setEstado] = useState({ usuarioId: null, carrito: null, error: null })
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    if (usuarioId === null) return
    const controller = new AbortController()
    obtenerCarrito(controller.signal)
      .then(carrito => setEstado({ usuarioId, carrito, error: null }))
      .catch(error => {
        if (!controller.signal.aborted) setEstado({ usuarioId, carrito: null, error })
      })
    return () => controller.abort()
  }, [intento, usuarioId])

  const actualizar = useCallback(async operacion => {
    const carrito = await operacion()
    setEstado({ usuarioId, carrito, error: null })
    return carrito
  }, [usuarioId])

  const propio = estado.usuarioId === usuarioId && usuarioId !== null
  const carrito = propio ? estado.carrito : null
  const error = propio ? estado.error : null

  const valor = useMemo(() => ({
    carrito,
    error,
    unidades: carrito?.items.reduce((total, item) => total + item.cantidad, 0) ?? 0,
    recargar: () => setIntento(valor => valor + 1),
    agregar: (productoId, cantidad) => actualizar(() => agregarItem(productoId, cantidad)),
    cambiar: (productoId, cantidad) => actualizar(() => cambiarCantidad(productoId, cantidad)),
    quitar: productoId => actualizar(() => quitarItem(productoId)),
    vaciar: () => actualizar(vaciarCarrito),
    // Después de confirmar una compra la API ya vació el carrito: solo se actualiza la vista.
    limpiar: () => setEstado({ usuarioId, carrito: { items: [], totalCentavos: 0 }, error: null }),
  }), [carrito, error, actualizar, usuarioId])

  return <CarritoContexto.Provider value={valor}>{children}</CarritoContexto.Provider>
}
