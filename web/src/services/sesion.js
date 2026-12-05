const clave = 'cilsa_sesion'

/** Devuelve el vencimiento del token en milisegundos (campo exp del JWT). */
function vencimiento(token) {
  try {
    const contenido = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(contenido)).exp * 1000
  } catch {
    return 0
  }
}

export function leerSesion() {
  try {
    const sesion = JSON.parse(localStorage.getItem(clave))
    if (sesion?.token && sesion.usuario && sesion.expira > Date.now()) return sesion
    if (sesion) localStorage.removeItem(clave)
  } catch {
    // Sin acceso al almacenamiento del navegador: se trabaja sin sesión guardada.
  }
  return null
}

export function guardarSesion({ usuario, token }) {
  const sesion = { usuario, token, expira: vencimiento(token) }
  try {
    localStorage.setItem(clave, JSON.stringify(sesion))
  } catch {
    // La sesión sigue activa en memoria aunque no se pueda guardar.
  }
  return sesion
}

export function borrarSesion() {
  try {
    localStorage.removeItem(clave)
  } catch {
    // Nada que borrar si el almacenamiento no está disponible.
  }
}

export const claveSesion = clave
