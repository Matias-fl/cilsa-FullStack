import { useState } from 'react'
import { Link } from 'react-router-dom'
import Productos, { FotoProducto } from '../components/Productos'
import Resultado from '../components/Resultado'
import { useConsulta } from '../hooks/useConsulta'
import { productos } from '../services/productos'
import { categorias } from '../services/categorias'
import { articulosPorCategoria, nombreCategoria } from '../utils/catalogo'
import portada from '../assets/portada-auriculares.png'
import './Tienda.css'

const listarProductos = signal => productos({ porPagina: 100 }, signal).then(({ items }) => items)
const campanas = [
  { titulo: 'Sonido sin cables', texto: 'Explorá los modelos de AirPods.', busqueda: 'AirPods', accion: 'Ver auriculares' },
  { titulo: 'Un lugar para vos', texto: 'Descubrí los muebles de Annibale Colombo.', busqueda: 'Annibale Colombo', accion: 'Ver muebles' },
  { titulo: 'A tu hora', texto: 'Encontrá tu próximo reloj de pulsera.', busqueda: 'Watch', accion: 'Ver relojes' },
]

function Banner({ items }) {
  const [indice, setIndice] = useState(0)
  const actual = campanas[indice]
  const foto = items.find(item => item.nombre.includes(actual.busqueda))
  return (
    <section className="banner-market" aria-label="Colecciones del catálogo">
      <div className="banner-copy" aria-live="polite">
        <h1>{actual.titulo}</h1><p>{actual.texto}</p>
        <Link className="accion" to={`/catalogo?q=${encodeURIComponent(actual.busqueda)}`}>{actual.accion} →</Link>
      </div>
      <div className="banner-imagen">
        {indice === 0 ? <img src={portada} alt="" fetchPriority="high" /> : foto && <FotoProducto producto={foto} prioritaria />}
      </div>
      <div className="selector-banner" role="group" aria-label="Elegir colección">
        {campanas.map((c, i) => <button key={c.titulo} type="button" aria-label={c.titulo}
          aria-pressed={i === indice} onClick={() => setIndice(i)} />)}
      </div>
    </section>
  )
}

export default function Inicio() {
  const publicaciones = useConsulta(listarProductos)
  const rubros = useConsulta(categorias)
  const grupos = articulosPorCategoria(publicaciones.datos ?? [])
  const accesos = rubros.datos ?? []
  const destacados = [...grupos.values()].map(items => items[0]).slice(0, 6)
  const seleccionados = new Set(destacados.map(p => p.id))
  const economicos = [...grupos.values()].flat().filter(p => !seleccionados.has(p.id))
    .sort((a, b) => a.precioCentavos - b.precioCentavos).slice(0, 6)
  return (
    <div className="inicio mercado">
      <Banner items={publicaciones.datos ?? []} />
      <section className="panel-market">
        <div className="titulo-seccion"><h2>Comprá por categoría</h2><Link to="/categorias">Ver todas</Link></div>
        <Resultado consulta={rubros} recurso="las categorías">
          {() => accesos.length ? <ul className="atajos-market">{accesos.map(c => (
            <li key={c.id}><Link to={`/catalogo?categoriaId=${c.id}`}>
              <span className="miniatura-rubro">{grupos.get(c.id)?.[0] && <FotoProducto producto={grupos.get(c.id)[0]} />}</span>
              {nombreCategoria(c.nombre)}
            </Link></li>
          ))}</ul> : <p>Todavía no hay categorías disponibles.</p>}
        </Resultado>
      </section>
      <Resultado consulta={publicaciones} recurso="los productos">
        {() => <>
          <section className="panel-market">
            <div className="titulo-seccion"><h2>Productos destacados</h2><Link to="/catalogo">Ver catálogo</Link></div>
            <Productos items={destacados} />
          </section>
          {economicos.length > 0 && <section className="panel-market">
            <div className="titulo-seccion"><h2>Precios más bajos</h2></div>
            <Productos items={economicos} />
          </section>}
        </>}
      </Resultado>
      <footer className="pie"><Link className="marca" to="/"><strong>CILSA</strong> Tienda</Link><Link to="/catalogo">Explorar catálogo →</Link></footer>
    </div>
  )
}
