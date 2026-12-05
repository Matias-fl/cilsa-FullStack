import { useId, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useCarrito } from '../hooks/useCarrito'
import { useConsulta } from '../hooks/useConsulta'
import { useDesplegable } from '../hooks/useDesplegable'
import { useSesion } from '../hooks/useSesion'
import { categorias } from '../services/categorias'
import { nombreCategoria } from '../utils/catalogo'
import Buscador from './Buscador'

const accesosRapidos = ['smartphones', 'laptops', 'watches', 'kitchen-accessories', 'groceries', 'sports-accessories']

function IconoCarrito() {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M3 4h2l2.4 11h11l2-8H6.2" /><circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" />
  </svg>
}

function IconoBolsa() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M6 7h12l-1 13H7L6 7z" /><path d="M9 7a3 3 0 0 1 6 0" />
  </svg>
}

function IconoPersona() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
  </svg>
}

const paginasDeCuenta = ['/ingresar', '/registrarse']

function Avatar({ usuario }) {
  const [fallida, setFallida] = useState(null)
  if (usuario.imagenUrl && fallida !== usuario.imagenUrl) {
    return <img className="avatar" src={usuario.imagenUrl} alt="" onError={() => setFallida(usuario.imagenUrl)} />
  }
  return <span className="avatar" aria-hidden="true">{[...usuario.nombre.trim()][0]?.toUpperCase() ?? '?'}</span>
}

function MenuUsuario({ usuario, onSalir }) {
  const { abierto, setAbierto, contenedor } = useDesplegable()
  const idPanel = useId()
  const primerNombre = usuario.nombre.trim().split(/\s+/)[0]
  return (
    <div className="menu-usuario" ref={contenedor}>
      <button type="button" className="enlace-cuenta boton-usuario" aria-expanded={abierto} aria-controls={idPanel}
        aria-label={`Hola, ${primerNombre}: menú de tu cuenta`} onClick={() => setAbierto(valor => !valor)}>
        <Avatar usuario={usuario} />
        <span>Hola, {primerNombre}</span>
      </button>
      <div id={idPanel} className="panel-usuario" hidden={!abierto}>
        <p className="panel-usuario-datos"><strong>{usuario.nombre}</strong><span>{usuario.email}</span></p>
        <Link to="/compras">Mis compras</Link>
        <button type="button" onClick={() => { setAbierto(false); onSalir() }}>Salir</button>
      </div>
    </div>
  )
}

function MenuCategorias({ lista }) {
  const { abierto, setAbierto, contenedor } = useDesplegable()
  const idPanel = useId()

  return (
    <div className="menu-categorias" ref={contenedor}>
      <button type="button" className="boton-categorias" aria-expanded={abierto} aria-controls={idPanel}
        onClick={() => setAbierto(valor => !valor)}>
        Categorías <span aria-hidden="true">{abierto ? '▴' : '▾'}</span>
      </button>
      <div id={idPanel} className="panel-categorias" hidden={!abierto}>
        <p className="panel-categorias-titulo">Todas las categorías</p>
        <ul>
          {lista.map(c => <li key={c.id}><Link to={`/catalogo?categoriaId=${c.id}`}>{nombreCategoria(c.nombre)}</Link></li>)}
        </ul>
      </div>
    </div>
  )
}

export default function Header() {
  const { search, pathname } = useLocation()
  const { unidades } = useCarrito()
  const { usuario, salir } = useSesion()
  const desde = paginasDeCuenta.includes(pathname) ? undefined : { desde: pathname + search }
  const rubros = useConsulta(categorias)
  const consulta = pathname === '/catalogo' ? new URLSearchParams(search).get('q') ?? '' : ''
  const lista = rubros.datos ?? []
  const rapidos = accesosRapidos.map(nombre => lista.find(c => c.nombre === nombre)).filter(Boolean)

  return (
    <header className="encabezado">
      <div className="contenedor encabezado-fila">
        <Link className="marca" to="/">cilsa<span aria-hidden="true">·</span>tienda</Link>
        <Buscador key={consulta} inicial={consulta} />
      </div>
      <div className="contenedor secciones">
        <nav className="secciones-nav" aria-label="Secciones">
          <MenuCategorias lista={lista} />
          <div className="secciones-enlaces">
            <NavLink to="/" end>Inicio</NavLink>
            <NavLink to="/catalogo" end>Catálogo</NavLink>
            <span className="separador" aria-hidden="true" />
            {rapidos.map(c => <Link key={c.id} to={`/catalogo?categoriaId=${c.id}`}>{nombreCategoria(c.nombre)}</Link>)}
          </div>
        </nav>
        <nav className="cuenta" aria-label="Cuenta">
          {usuario ? <MenuUsuario usuario={usuario} onSalir={salir} /> : <>
            <NavLink to="/ingresar" className="enlace-cuenta" state={desde}
              aria-label="Ingresá a tu cuenta"><IconoPersona /><span>Ingresá</span></NavLink>
            <NavLink to="/registrarse" className="enlace-cuenta solo-escritorio" state={desde}>
              <span>Creá tu cuenta</span>
            </NavLink>
          </>}
          <NavLink to="/compras" end className="enlace-cuenta" aria-label="Mis compras"><IconoBolsa /><span>Mis compras</span></NavLink>
          <NavLink to="/carrito" className="enlace-cuenta boton-carrito"
            aria-label={`Carrito, ${unidades} ${unidades === 1 ? 'unidad' : 'unidades'}`}>
            <span className="icono-carrito">
              <IconoCarrito />
              {unidades > 0 && <span className="contador" aria-hidden="true">{unidades > 99 ? '99+' : unidades}</span>}
            </span>
            <span aria-hidden="true">Carrito</span>
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
