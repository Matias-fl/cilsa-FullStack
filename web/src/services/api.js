import axios from 'axios'
import { leerSesion } from './sesion.js'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use(config => {
  const token = leerSesion()?.token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export default api
