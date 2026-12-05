import { useEffect, useRef, useState } from 'react'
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
  { id: 'audio', etiqueta: 'Audio', titulo: 'Sonido sin cables', texto: 'Explorá los modelos de AirPods y llevá tu música a todos lados.', busqueda: 'AirPods', accion: 'Ver auriculares', tema: 'claro', portada: true },
  { id: 'hogar', etiqueta: 'Hogar', titulo: 'Un lugar para vos', texto: 'Descubrí los muebles de Annibale Colombo para tu living.', busqueda: 'Annibale Colombo', accion: 'Ver muebles', tema: 'ambar' },
  { id: 'relojes', etiqueta: 'Relojes', titulo: 'Tu próximo reloj está acá', texto: 'Modelos de pulsera para usar todos los días.', busqueda: 'Watch', accion: 'Ver relojes', tema: 'oscuro' },
]
const listarFotosCampanas = signal => Promise.all(campanas.map(c => c.portada ? null
  : productos({ q: c.busqueda, porPagina: 1 }, signal).then(({ items }) => items[0] ?? null)))
const intervalo = 6000

function IconoPausa({ pausado }) {
  return pausado
    ? <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5l12 7-12 7z" /></svg>
    : <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z" /></svg>
}

function Carrusel() {
  const fotos = useConsulta(listarFotosCampanas)
  const [indice, setIndice] = useState(0)
  const [pausado, setPausado] = useState(false)
  const [encima, setEncima] = useState(false)
  const [enFoco, setEnFoco] = useState(false)
  const [movimientoReducido] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const inicioDeslizar = useRef(null)
  const total = campanas.length
  const avanza = !pausado && !movimientoReducido && !encima && !enFoco
  const actual = campanas[indice]
  const foto = fotos.datos?.[indice]

  useEffect(() => {
    if (!avanza) return
    const reloj = setInterval(() => setIndice(i => (i + 1) % total), intervalo)
    return () => clearInterval(reloj)
  }, [avanza, total])

  const mover = paso => setIndice(i => (i + paso + total) % total)

  return (
    <section className={`carrusel tema-${actual.tema}`} aria-roledescription="carrusel" aria-label="Colecciones destacadas"
      onMouseEnter={() => setEncima(true)} onMouseLeave={() => setEncima(false)}
      onFocus={() => setEnFoco(true)}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setEnFoco(false) }}
      onPointerDown={e => { inicioDeslizar.current = e.clientX }}
      onPointerUp={e => {
        if (inicioDeslizar.current === null) return
        const distancia = e.clientX - inicioDeslizar.current
        inicioDeslizar.current = null
        if (Math.abs(distancia) > 60) mover(distancia < 0 ? 1 : -1)
      }}>
      <div key={actual.id} className="carrusel-diapositiva" role="group" aria-roledescription="diapositiva"
        aria-label={`${indice + 1} de ${total}: ${actual.titulo}`} aria-live={avanza ? 'off' : 'polite'}>
        <div className="carrusel-texto">
          <p className="carrusel-etiqueta">{actual.etiqueta}</p>
          <h2>{actual.titulo}</h2>
          <p>{actual.texto}</p>
          <Link className="carrusel-accion" to={`/catalogo?q=${encodeURIComponent(actual.busqueda)}`}>{actual.accion}</Link>
        </div>
        <div className="carrusel-arte">
          {actual.portada
            ? <img className="arte-portada" src={portada} alt="" fetchPriority="high" draggable="false" />
            : <span className="arte-circulo">{foto && <FotoProducto producto={foto} prioritaria />}</span>}
        </div>
      </div>
      <button type="button" className="carrusel-flecha anterior" aria-label="Diapositiva anterior" onClick={() => mover(-1)}>‹</button>
      <button type="button" className="carrusel-flecha siguiente" aria-label="Diapositiva siguiente" onClick={() => mover(1)}>›</button>
      <div className="carrusel-controles">
        <div className="carrusel-puntos" role="group" aria-label="Elegir diapositiva">
          {campanas.map((c, i) => <button key={c.id} type="button" aria-label={`Ir a ${c.titulo}`}
            aria-current={i === indice ? 'true' : undefined} onClick={() => setIndice(i)} />)}
        </div>
        {!movimientoReducido && <button type="button" className="carrusel-pausa"
          aria-label={pausado ? 'Reanudar el carrusel' : 'Pausar el carrusel'} onClick={() => setPausado(valor => !valor)}>
          <IconoPausa pausado={pausado} />
        </button>}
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
      <h1 className="visualmente-oculto">cilsa·tienda: catálogo, categorías y ofertas</h1>
      <Carrusel />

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
