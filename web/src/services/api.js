import axios from 'axios'
import { borrarSesion, claveSesion, leerSesion } from './sesion.js'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use(config => {
  const token = leerSesion()?.token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Si la API rechaza el token, se cierra la sesión. Se registra al cargar el módulo para cubrir
// también los primeros pedidos de cada página; el evento storage avisa a SesionProvider.
api.interceptors.response.use(undefined, error => {
  if (error.response?.data?.codigo === 'NO_AUTENTICADO' && leerSesion()) {
    borrarSesion()
    window.dispatchEvent(new StorageEvent('storage', { key: claveSesion }))
  }
  return Promise.reject(error)
})

export default api
