import { useRef, useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import Campo from '../components/Campo'
import { useSesion } from '../hooks/useSesion'
import { mensajeDeError } from '../utils/formato'
import { validarCuenta } from '../utils/validacion'
import { useTitulo } from '../hooks/useTitulo'

const camposRegistro = ['nombre', 'email', 'password', 'repetir', 'imagenUrl']
const camposIngreso = ['email', 'password']

function FormularioCuenta({ esRegistro }) {
  const { usuario, ingresar, registrarse } = useSesion()
  const { state } = useLocation()
  const formulario = useRef(null)
  const [datos, setDatos] = useState({ nombre: '', email: '', password: '', repetir: '', imagenUrl: '' })
  const [errores, setErrores] = useState({})
  const [estado, setEstado] = useState({ enviando: false, error: null })
  const campos = esRegistro ? camposRegistro : camposIngreso
  useTitulo(esRegistro ? 'Creá tu cuenta' : 'Ingresá')

  // accion: lo que el usuario quiso hacer sin sesión (por ejemplo, agregar al carrito); la página de origen lo retoma.
  if (usuario) return <Navigate to={state?.desde ?? '/'} state={state?.accion && { accion: state.accion }} replace />

  function cambiar(evento) {
    const { name, value } = evento.target
    setDatos(actuales => ({ ...actuales, [name]: value }))
    if (errores[name]) setErrores(actuales => ({ ...actuales, [name]: undefined }))
  }

  async function enviar(evento) {
    evento.preventDefault()
    const encontrados = validarCuenta(datos, esRegistro)
    setErrores(encontrados)
    const primero = campos.find(campo => encontrados[campo])
    if (primero) {
      formulario.current.elements[primero].focus()
      return
    }
    setEstado({ enviando: true, error: null })
    try {
      if (esRegistro) {
        await registrarse({ ...datos, nombre: datos.nombre.trim(), email: datos.email.trim(), imagenUrl: datos.imagenUrl.trim() })
      } else {
        await ingresar(datos.email.trim(), datos.password)
      }
    } catch (error) {
      setEstado({ enviando: false, error: mensajeDeError(error) })
    }
  }

  const propiedades = nombre => ({ name: nombre, value: datos[nombre], onChange: cambiar, error: errores[nombre] })

  return (
    <section className="panel cuenta-panel" aria-labelledby="tit-cuenta">
      <h1 id="tit-cuenta">{esRegistro ? 'Creá tu cuenta' : 'Ingresá a tu cuenta'}</h1>
      <p className="texto-apagado">
        {esRegistro ? 'Completá tus datos para registrarte en cilsa·tienda.' : 'Usá el correo y la contraseña con los que te registraste.'}
      </p>
      {estado.error && <p className="aviso aviso-error" role="alert">{estado.error}</p>}
      <form ref={formulario} className="formulario-cuenta" noValidate onSubmit={enviar}>
        {esRegistro && <Campo etiqueta="Nombre y apellido" autoComplete="name" maxLength={100} {...propiedades('nombre')} />}
        <Campo etiqueta="Correo electrónico" type="email" autoComplete="email" inputMode="email" {...propiedades('email')} />
        <Campo etiqueta="Contraseña" type="password" autoComplete={esRegistro ? 'new-password' : 'current-password'}
          ayuda={esRegistro ? 'Mínimo 8 caracteres.' : undefined} {...propiedades('password')} />
        {esRegistro && <>
          <Campo etiqueta="Repetí la contraseña" type="password" autoComplete="new-password" {...propiedades('repetir')} />
          <Campo etiqueta="Foto de perfil (opcional)" type="url" autoComplete="photo" placeholder="https://…"
            ayuda="Enlace a una imagen. Si lo dejás vacío, mostramos tu inicial." {...propiedades('imagenUrl')} />
        </>}
        <button type="submit" className="boton-primario" disabled={estado.enviando}>
          {estado.enviando ? (esRegistro ? 'Creando cuenta…' : 'Ingresando…') : (esRegistro ? 'Crear cuenta' : 'Ingresar')}
        </button>
      </form>
      <p className="cuenta-alternativa">
        {esRegistro ? '¿Ya tenés cuenta? ' : '¿No tenés cuenta? '}
        <Link to={esRegistro ? '/ingresar' : '/registrarse'} state={state}>{esRegistro ? 'Ingresá' : 'Creá una'}</Link>
      </p>
    </section>
  )
}

export function Ingresar() {
  return <FormularioCuenta key="ingresar" esRegistro={false} />
}

export function Registrarse() {
  return <FormularioCuenta key="registro" esRegistro />
}
