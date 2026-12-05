import { Link, Route, Routes } from 'react-router-dom'
import Header from './components/Header'
import Categorias from './pages/Categorias'
import './App.css'

import Inicio from './pages/Inicio'
import Catalogo from './pages/Catalogo'
import DetalleProducto from './pages/DetalleProducto'

export default function App() {
  return (
    <>
      <a className="salto" href="#contenido">Saltar al contenido</a>
      <Header />
      <main id="contenido" className="contenedor contenido" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/categorias" element={<Categorias />} />
          <Route path="/productos/:id" element={<DetalleProducto />} />
          <Route path="/catalogo" element={<Catalogo />} />
          <Route path="/ingresar" element={<h1>Ingresar</h1>} />
          <Route path="/carrito" element={<h1>Carrito</h1>} />
          <Route path="*" element={<><h1>Página no encontrada</h1><Link to="/">Volver al inicio</Link></>} />
        </Routes>
      </main>
    </>
  )
}
