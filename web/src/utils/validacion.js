const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Mismas reglas que valida la API en /login y /register. */
export function validarCuenta({ nombre, email, password, repetir, imagenUrl }, esRegistro) {
  const errores = {}
  if (esRegistro) {
    const largo = [...nombre.trim()].length
    if (!largo) errores.nombre = 'Ingresá tu nombre.'
    else if (largo > 100) errores.nombre = 'El nombre puede tener hasta 100 caracteres.'
  }
  if (!email.trim()) errores.email = 'Ingresá tu correo electrónico.'
  else if (!formatoEmail.test(email.trim()) || email.trim().length > 254) errores.email = 'Revisá el correo: falta la @ o el dominio.'

  const largoClave = [...password].length
  if (!largoClave) errores.password = 'Ingresá tu contraseña.'
  else if (largoClave > 128) errores.password = 'La contraseña puede tener hasta 128 caracteres.'
  else if (esRegistro && largoClave < 8) errores.password = 'La contraseña debe tener al menos 8 caracteres.'

  if (esRegistro) {
    if (repetir !== password) errores.repetir = 'Las contraseñas no coinciden.'
    if (imagenUrl.trim() && !esUrlWeb(imagenUrl.trim())) errores.imagenUrl = 'Usá un enlace que empiece con http:// o https://.'
  }
  return errores
}

function esUrlWeb(texto) {
  try {
    return ['http:', 'https:'].includes(new URL(texto).protocol)
  } catch {
    return false
  }
}
