import { Link, Route, Routes, useSearchParams } from 'react-router-dom'
import Header from './components/Header'
import Categorias from './pages/Categorias'
import './App.css'

function Catalogo() {
  const [params] = useSearchParams()
  const busqueda = params.get('q')
  return <h1>{busqueda ? `Resultados para “${busqueda}”` : 'Catálogo'}</h1>
}

export default function App() {
  return (
    <>
      <a className="salto" href="#contenido">Saltar al contenido</a>
      <Header />
      <main id="contenido" className="contenedor contenido" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Categorias inicio />} />
          <Route path="/categorias" element={<Categorias />} />
          <Route path="/catalogo" element={<Catalogo />} />
          <Route path="/ingresar" element={<h1>Ingresar</h1>} />
          <Route path="/carrito" element={<h1>Carrito</h1>} />
          <Route path="*" element={<><h1>Página no encontrada</h1><Link to="/">Volver al inicio</Link></>} />
        </Routes>
      </main>
    </>
  )
}
