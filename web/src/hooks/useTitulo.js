import { useEffect } from 'react'

const sitio = 'cilsa·tienda'

/** Pone el título de la pestaña de la página actual; App lo anuncia a los lectores de pantalla. */
export function useTitulo(titulo) {
  useEffect(() => {
    document.title = titulo ? `${titulo} | ${sitio}` : sitio
  }, [titulo])
}
