import { useEffect, useMemo, useState } from 'react'
import api from '../services/api'
import { login, register } from '../services/auth'
import { borrarSesion, claveSesion, guardarSesion, leerSesion } from '../services/sesion'
import { SesionContexto } from './sesionContexto'

export default function SesionProvider({ children }) {
  const [sesion, setSesion] = useState(leerSesion)

  // El token dura una hora: al vencer, se cierra la sesión.
  useEffect(() => {
    if (!sesion) return
    const id = setTimeout(() => {
      borrarSesion()
      setSesion(null)
    }, Math.max(0, sesion.expira - Date.now()))
    return () => clearTimeout(id)
  }, [sesion])

  // Si la API rechaza el token (vencido, firmado con otro secreto o alterado), se cierra la sesión.
  useEffect(() => {
    const id = api.interceptors.response.use(undefined, error => {
      if (error.response?.data?.codigo === 'NO_AUTENTICADO') {
        borrarSesion()
        setSesion(null)
      }
      return Promise.reject(error)
    })
    return () => api.interceptors.response.eject(id)
  }, [])

  // Si se ingresa o se sale en otra pestaña, esta también se actualiza.
  useEffect(() => {
    function sincronizar(evento) {
      if (evento.key === null || evento.key === claveSesion) setSesion(leerSesion())
    }
    window.addEventListener('storage', sincronizar)
    return () => window.removeEventListener('storage', sincronizar)
  }, [])

  const valor = useMemo(() => ({
    usuario: sesion?.usuario ?? null,
    ingresar: async (email, password) => setSesion(guardarSesion(await login(email, password))),
    registrarse: async ({ nombre, email, password, imagenUrl }) =>
      setSesion(guardarSesion(await register(nombre, email, password, imagenUrl))),
    salir: () => {
      borrarSesion()
      setSesion(null)
    },
  }), [sesion])

  return <SesionContexto.Provider value={valor}>{children}</SesionContexto.Provider>
}
