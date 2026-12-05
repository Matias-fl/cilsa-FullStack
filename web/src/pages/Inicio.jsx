import { useState } from 'react'
import { Link } from 'react-router-dom'
import Productos, { FotoProducto } from '../components/Productos'
import Resultado from '../components/Resultado'
import { useConsulta } from '../hooks/useConsulta'
import { categorias } from '../services/categorias'
import { productos } from '../services/productos'
import { articulosPorCategoria, nombreCategoria } from '../utils/catalogo'
import portada from '../assets/portada-auriculares.png'

const listarProductos = signal => productos({ porPagina: 100 }, signal).then(({ items }) => items)
const campanas = [
  { etiqueta: 'Audio', titulo: 'Sonido sin cables', texto: 'Explorá los modelos de AirPods.', busqueda: 'AirPods', accion: 'Ver auriculares' },
  { etiqueta: 'Hogar', titulo: 'Un lugar para vos', texto: 'Descubrí los muebles de Annibale Colombo.', busqueda: 'Annibale Colombo', accion: 'Ver muebles' },
  { etiqueta: 'Relojes', titulo: 'Tu próximo reloj está acá', texto: 'Modelos de pulsera para todos los días.', busqueda: 'Watch', accion: 'Ver relojes' },
]

function Banner({ items }) {
  const [indice, setIndice] = useState(0)
  const actual = campanas[indice]
  const foto = items.find(item => item.nombre.includes(actual.busqueda))
  return (
    <section className="banner" aria-label="Colecciones del catálogo">
      <div className="banner-texto" aria-live="polite">
        <p className="banner-etiqueta">{actual.etiqueta}</p>
        <h1>{actual.titulo}</h1>
        <p>{actual.texto}</p>
        <Link className="boton-primario" to={`/catalogo?q=${encodeURIComponent(actual.busqueda)}`}>{actual.accion}</Link>
      </div>
      <div className="banner-imagen">
        {indice === 0 ? <img src={portada} alt="" fetchPriority="high" />
          : foto ? <FotoProducto producto={foto} prioritaria /> : <span className="foto-faltante">{actual.etiqueta}</span>}
      </div>
      <div className="banner-selector" role="group" aria-label="Elegir colección">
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
  const destacados = [...grupos.values()].map(items => items[0]).slice(0, 6)
  const elegidos = new Set(destacados.map(p => p.id))
  const baratos = [...grupos.values()].flat().filter(p => !elegidos.has(p.id) && p.precioCentavos > 0)
    .sort((a, b) => a.precioCentavos - b.precioCentavos).slice(0, 6)

  return (
    <>
      <Banner items={publicaciones.datos ?? []} />

      <section className="panel" aria-labelledby="tit-categorias">
        <div className="titulo-seccion"><h2 id="tit-categorias">Categorías</h2><Link to="/categorias">Ver todas</Link></div>
        <Resultado consulta={rubros} recurso="las categorías">
          {lista => lista.length ? <ul className="atajos-categorias">{lista.map(c => (
            <li key={c.id}><Link to={`/catalogo?categoriaId=${c.id}`}>
              <span className="circulo-categoria">{grupos.get(c.id)?.[0] && <FotoProducto producto={grupos.get(c.id)[0]} />}</span>
              {nombreCategoria(c.nombre)}
            </Link></li>
          ))}</ul> : <p className="estado">Todavía no hay categorías.</p>}
        </Resultado>
      </section>

      <Resultado consulta={publicaciones} recurso="los productos">
        {() => <>
          <section className="panel" aria-labelledby="tit-destacados">
            <div className="titulo-seccion"><h2 id="tit-destacados">Destacados</h2><Link to="/catalogo">Ver todos</Link></div>
            <Productos items={destacados} />
          </section>
          {baratos.length > 0 && <section className="panel" aria-labelledby="tit-baratos">
            <div className="titulo-seccion"><h2 id="tit-baratos">Precios más bajos</h2></div>
            <Productos items={baratos} />
          </section>}
        </>}
      </Resultado>
    </>
  )
}
