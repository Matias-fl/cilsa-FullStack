import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useCarrito } from '../hooks/useCarrito'

function IconoBuscar() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
  </svg>
}

function IconoCarrito() {
  return <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M3 4h2l2.4 11h11l2-8H6.2" /><circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" />
  </svg>
}

export default function Header() {
  const { search, pathname } = useLocation()
  const navegar = useNavigate()
  const { unidades } = useCarrito()
  const consulta = pathname === '/catalogo' ? new URLSearchParams(search).get('q') ?? '' : ''

  function buscar(evento) {
    evento.preventDefault()
    const texto = new FormData(evento.currentTarget).get('q').trim()
    navegar(texto ? `/catalogo?q=${encodeURIComponent(texto)}` : '/catalogo')
  }

  return (
    <header className="encabezado">
      <div className="contenedor encabezado-fila">
        <Link className="marca" to="/">cilsa<span aria-hidden="true">·</span>tienda</Link>
        <form className="buscador" role="search" onSubmit={buscar}>
          <label className="visualmente-oculto" htmlFor="buscar">Buscar productos</label>
          <input key={consulta} id="buscar" type="search" name="q" defaultValue={consulta}
            placeholder="Buscar productos, marcas y más…" />
          <button type="submit" aria-label="Buscar"><IconoBuscar /></button>
        </form>
        <nav className="cuenta" aria-label="Cuenta">
          <NavLink to="/compras" end>Mis compras</NavLink>
          <NavLink to="/carrito" className="boton-carrito"
            aria-label={`Carrito, ${unidades} ${unidades === 1 ? 'unidad' : 'unidades'}`}>
            <IconoCarrito />
            {unidades > 0 && <span className="contador" aria-hidden="true">{unidades > 99 ? '99+' : unidades}</span>}
          </NavLink>
        </nav>
      </div>
      <nav className="contenedor secciones" aria-label="Secciones">
        <NavLink to="/" end>Inicio</NavLink>
        <NavLink to="/categorias">Categorías</NavLink>
        <NavLink to="/catalogo" end>Catálogo</NavLink>
      </nav>
    </header>
  )
}
