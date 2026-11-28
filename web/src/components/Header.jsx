import { Link, NavLink, useLocation } from 'react-router-dom'

export default function Header() {
  const { search } = useLocation()
  const consulta = new URLSearchParams(search).get('q') ?? ''

  return (
    <header>
      <div className="barra">
        <div className="contenedor cabecera">
          <Link className="marca" to="/"><strong>CILSA</strong> Tienda</Link>
          <form className="buscador" role="search" action="/catalogo">
            <input key={consulta} type="search" name="q" defaultValue={consulta}
              aria-label="Buscar productos" placeholder="Buscar productos" />
            <button type="submit">Buscar</button>
          </form>
          <nav className="enlaces" aria-label="Cuenta y carrito">
            <NavLink to="/ingresar">Ingresar</NavLink>
            <NavLink to="/carrito">Carrito</NavLink>
          </nav>
        </div>
      </div>
      <nav className="contenedor enlaces secciones" aria-label="Secciones">
        <NavLink to="/" end>Inicio</NavLink>
        <NavLink to="/categorias">Categorías</NavLink>
        <NavLink to="/catalogo">Catálogo</NavLink>
      </nav>
    </header>
  )
}
