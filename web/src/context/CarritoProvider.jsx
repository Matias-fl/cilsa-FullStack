import { useCallback, useEffect, useMemo, useState } from 'react'
import { agregarItem, cambiarCantidad, carrito as obtenerCarrito, quitarItem } from '../services/carrito'
import { CarritoContexto } from './carritoContexto'

export default function CarritoProvider({ children }) {
  const [carrito, setCarrito] = useState(null)
  const [error, setError] = useState(false)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    obtenerCarrito(controller.signal)
      .then(datos => {
        setCarrito(datos)
        setError(false)
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true)
      })
    return () => controller.abort()
  }, [intento])

  const actualizar = useCallback(async operacion => {
    const datos = await operacion()
    setCarrito(datos)
    return datos
  }, [])

  const valor = useMemo(() => ({
    carrito,
    error,
    unidades: carrito?.items.reduce((total, item) => total + item.cantidad, 0) ?? 0,
    recargar: () => setIntento(valor => valor + 1),
    agregar: (productoId, cantidad) => actualizar(() => agregarItem(productoId, cantidad)),
    cambiar: (productoId, cantidad) => actualizar(() => cambiarCantidad(productoId, cantidad)),
    quitar: productoId => actualizar(() => quitarItem(productoId)),
    vaciar: () => setCarrito({ items: [], totalCentavos: 0 }),
  }), [carrito, error, actualizar])

  return <CarritoContexto.Provider value={valor}>{children}</CarritoContexto.Provider>
}
