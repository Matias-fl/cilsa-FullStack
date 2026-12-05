import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'

/** Estado de un menú desplegable: se cierra al hacer clic afuera, con Escape o al cambiar de página. */
export function useDesplegable() {
  const [abierto, setAbierto] = useState(false)
  const contenedor = useRef(null)
  const { pathname, search } = useLocation()
  const [ruta, setRuta] = useState(pathname + search)

  if (ruta !== pathname + search) {
    setRuta(pathname + search)
    setAbierto(false)
  }

  useEffect(() => {
    if (!abierto) return
    function cerrarAfuera(evento) {
      if (!contenedor.current?.contains(evento.target)) setAbierto(false)
    }
    function cerrarConEscape(evento) {
      if (evento.key === 'Escape') {
        setAbierto(false)
        contenedor.current?.querySelector('button')?.focus()
      }
    }
    document.addEventListener('pointerdown', cerrarAfuera)
    document.addEventListener('keydown', cerrarConEscape)
    return () => {
      document.removeEventListener('pointerdown', cerrarAfuera)
      document.removeEventListener('keydown', cerrarConEscape)
    }
  }, [abierto])

  return { abierto, setAbierto, contenedor }
}
