import api from './api.js'

function conSesion({ data, headers }) {
  const token = headers.authorization?.replace(/^Bearer\s+/i, '')
  if (!token) throw new Error('El servidor no devolvió la sesión.')
  return {
    usuario: { id: data.id, nombre: data.name, email: data.email, imagenUrl: data.image ?? null },
    token,
  }
}

export function login(email, password) {
  return api.post('/login', { email, password }).then(conSesion)
}

export function register(nombre, email, password, imagenUrl) {
  return api.post('/register', { name: nombre, email, password, image: imagenUrl || undefined }).then(conSesion)
}
