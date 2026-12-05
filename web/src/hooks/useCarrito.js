import { useContext } from 'react'
import { CarritoContexto } from '../context/carritoContexto'

export function useCarrito() {
  const contexto = useContext(CarritoContexto)
  if (!contexto) throw new Error('useCarrito debe usarse dentro de CarritoProvider.')
  return contexto
}
