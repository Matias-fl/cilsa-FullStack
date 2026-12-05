import { useCallback, useEffect, useMemo, useState } from 'react'
import { agregarItem, cambiarCantidad, carrito as obtenerCarrito, quitarItem } from '../services/carrito'
import { CarritoContexto } from './carritoContexto'

export default function CarritoProvider({ children }) {
  const [carrito, setCarrito] = useState(null)
  const [error, setError] = useState(null)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    obtenerCarrito(controller.signal)
      .then(datos => {
        setCarrito(datos)
        setError(null)
      })
      .catch(e => {
        if (!controller.signal.aborted) setError(e)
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
    // Quita todos los productos en el servidor y vuelve a leer el carrito para mostrar su estado real.
    vaciar: async () => {
      const ids = carrito?.items.map(item => item.producto.id) ?? []
      await Promise.allSettled(ids.map(id => quitarItem(id)))
      const datos = await obtenerCarrito()
      setCarrito(datos)
      if (datos.items.length) throw new Error('No se pudieron quitar todos los productos. Probá de nuevo.')
    },
    // Después de confirmar una compra la API ya vació el carrito: solo se actualiza la vista.
    limpiar: () => setCarrito({ items: [], totalCentavos: 0 }),
  }), [carrito, error, actualizar])

  return <CarritoContexto.Provider value={valor}>{children}</CarritoContexto.Provider>
}
