import { useEffect } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import Header from './components/Header'
import Carrito from './pages/Carrito'
import Catalogo from './pages/Catalogo'
import Categorias from './pages/Categorias'
import Compra from './pages/Compra'
import Compras from './pages/Compras'
import { Ingresar, Registrarse } from './pages/Cuenta'
import DetalleProducto from './pages/DetalleProducto'
import Inicio from './pages/Inicio'
import './App.css'
import './pages/Tienda.css'

function VolverArriba() {
  const { pathname, search } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname, search])
  return null
}

export default function App() {
  return (
    <>
      <a className="salto" href="#contenido">Saltar al contenido</a>
      <VolverArriba />
      <Header />
      <main id="contenido" className="contenedor contenido" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/categorias" element={<Categorias />} />
          <Route path="/catalogo" element={<Catalogo />} />
          <Route path="/productos/:id" element={<DetalleProducto />} />
          <Route path="/carrito" element={<Carrito />} />
          <Route path="/compras" element={<Compras />} />
          <Route path="/compras/:id" element={<Compra />} />
          <Route path="/ingresar" element={<Ingresar />} />
          <Route path="/registrarse" element={<Registrarse />} />
          <Route path="*" element={<section className="panel estado">
            <h1>Página no encontrada</h1><Link className="boton-primario" to="/">Volver al inicio</Link>
          </section>} />
        </Routes>
      </main>
      <footer className="pie">
        <div className="contenedor pie-fila">
          <span>cilsa·tienda — Trabajo Final Integrador, curso Full Stack Developer</span>
          <span>Compras ficticias: no se realizan cobros.</span>
        </div>
      </footer>
    </>
  )
}
