import { useEffect, useId, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useCarrito } from '../hooks/useCarrito'
import { useConsulta } from '../hooks/useConsulta'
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

function MenuCategorias({ lista }) {
  const [abierto, setAbierto] = useState(false)
  const idPanel = useId()
  const contenedor = useRef(null)
  const { pathname, search } = useLocation()
  const [ruta, setRuta] = useState(pathname + search)

  if (ruta !== pathname + search) {
    setRuta(pathname + search)
    setAbierto(false)
  }

  useEffect(() => {
    if (!abierto) return
    function cerrarAfuera(evento) {
      if (!contenedor.current?.contains(evento.target)) setAbierto(false)
    }
    function cerrarConEscape(evento) {
      if (evento.key === 'Escape') {
        setAbierto(false)
        contenedor.current?.querySelector('button')?.focus()
      }
    }
    document.addEventListener('pointerdown', cerrarAfuera)
    document.addEventListener('keydown', cerrarConEscape)
    return () => {
      document.removeEventListener('pointerdown', cerrarAfuera)
      document.removeEventListener('keydown', cerrarConEscape)
    }
  }, [abierto])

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

function useEncabezadoCompacto() {
  const [compacto, setCompacto] = useState(false)
  useEffect(() => {
    let anterior = window.scrollY
    function alDesplazar() {
      const actual = window.scrollY
      if (Math.abs(actual - anterior) < 8) return
      setCompacto(actual > 140 && actual > anterior)
      anterior = actual
    }
    window.addEventListener('scroll', alDesplazar, { passive: true })
    return () => window.removeEventListener('scroll', alDesplazar)
  }, [])
  return compacto
}

export default function Header() {
  const { search, pathname } = useLocation()
  const { unidades } = useCarrito()
  const rubros = useConsulta(categorias)
  const compacto = useEncabezadoCompacto()
  const consulta = pathname === '/catalogo' ? new URLSearchParams(search).get('q') ?? '' : ''
  const lista = rubros.datos ?? []
  const rapidos = accesosRapidos.map(nombre => lista.find(c => c.nombre === nombre)).filter(Boolean)

  return (
    <header className={`encabezado${compacto ? ' compacto' : ''}`}>
      <div className="contenedor encabezado-fila">
        <Link className="marca" to="/">cilsa<span aria-hidden="true">·</span>tienda</Link>
        <Buscador key={consulta} inicial={consulta} />
        <nav className="cuenta" aria-label="Cuenta">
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
      <div className="barra-secundaria">
        <nav className="contenedor secciones" aria-label="Secciones">
          <MenuCategorias lista={lista} />
          <div className="secciones-enlaces">
            <NavLink to="/" end>Inicio</NavLink>
            <NavLink to="/catalogo" end>Catálogo</NavLink>
            <span className="separador" aria-hidden="true" />
            {rapidos.map(c => <Link key={c.id} to={`/catalogo?categoriaId=${c.id}`}>{nombreCategoria(c.nombre)}</Link>)}
          </div>
        </nav>
      </div>
    </header>
  )
}
