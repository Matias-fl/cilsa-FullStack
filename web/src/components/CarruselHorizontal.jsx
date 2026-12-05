import { useCallback, useEffect, useRef, useState } from 'react'

function Flecha({ direccion }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d={direccion === 'anterior' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
  </svg>
}

export default function CarruselHorizontal({ etiqueta, children }) {
  const pista = useRef(null)
  const [bordes, setBordes] = useState({ inicio: true, fin: true })

  const medir = useCallback(() => {
    const elemento = pista.current
    if (!elemento) return
    setBordes({
      inicio: elemento.scrollLeft <= 2,
      fin: elemento.scrollLeft + elemento.clientWidth >= elemento.scrollWidth - 2,
    })
  }, [])

  useEffect(() => {
    const observador = new ResizeObserver(medir)
    observador.observe(pista.current)
    return () => observador.disconnect()
  }, [medir])

  function mover(sentido) {
    const elemento = pista.current
    elemento.scrollBy({ left: sentido * elemento.clientWidth * 0.85, behavior: 'smooth' })
  }

  const desborda = !(bordes.inicio && bordes.fin)
  return (
    <div className="carrusel-h" role="region" aria-label={etiqueta}>
      {desborda && <button type="button" className="carrusel-h-flecha anterior" aria-label="Ver anteriores"
        disabled={bordes.inicio} onClick={() => mover(-1)}><Flecha direccion="anterior" /></button>}
      <ul ref={pista} className="carrusel-h-pista" onScroll={medir}>{children}</ul>
      {desborda && <button type="button" className="carrusel-h-flecha siguiente" aria-label="Ver siguientes"
        disabled={bordes.fin} onClick={() => mover(1)}><Flecha direccion="siguiente" /></button>}
    </div>
  )
}
