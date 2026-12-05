import { useContext } from 'react'
import { SesionContexto } from '../context/sesionContexto'

export function useSesion() {
  const contexto = useContext(SesionContexto)
  if (!contexto) throw new Error('useSesion debe usarse dentro de SesionProvider.')
  return contexto
}
