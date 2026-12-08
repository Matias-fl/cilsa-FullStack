import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Productos, { FotoProducto } from '../components/Productos'
import { EsqueletoCategorias, EsqueletoTarjetas } from '../components/Cargando'
import Resultado from '../components/Resultado'
import { useConsulta } from '../hooks/useConsulta'
import { categorias } from '../services/categorias'
import { productos } from '../services/productos'
import { articulosPorCategoria, nombreCategoria } from '../utils/catalogo'
import portada from '../assets/portada-auriculares.png'
import { useTitulo } from '../hooks/useTitulo'

const listarProductos = signal => productos({ porPagina: 100 }, signal).then(({ items }) => items)
const campanas = [
  { id: 'audio', etiqueta: 'Audio', titulo: 'Sonido sin cables', texto: 'Explorá los modelos de AirPods y llevá tu música a todos lados.', busqueda: 'AirPods', accion: 'Ver auriculares', tema: 'claro', portada: true },
  { id: 'notebooks', etiqueta: 'Tecnología', titulo: 'Notebooks para estudiar y trabajar', texto: 'Equipos livianos con stock disponible.', busqueda: 'Matebook', accion: 'Ver notebooks', tema: 'menta' },
  { id: 'hogar', etiqueta: 'Hogar', titulo: 'Un lugar para vos', texto: 'Descubrí los muebles de Annibale Colombo para tu living.', busqueda: 'Annibale Colombo', accion: 'Ver muebles', tema: 'ambar' },
  { id: 'relojes', etiqueta: 'Relojes', titulo: 'Tu próximo reloj está acá', texto: 'Modelos de pulsera para usar todos los días.', busqueda: 'Watch', accion: 'Ver relojes', tema: 'oscuro' },
]
const listarFotosCampanas = signal => Promise.all(campanas.map(c => c.portada ? null
  : productos({ q: c.busqueda, porPagina: 1 }, signal).then(({ items }) => items[0] ?? null)))
const intervalo = 5000

function Flecha({ direccion }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d={direccion === 'anterior' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
  </svg>
}

function Carrusel() {
  const fotos = useConsulta(listarFotosCampanas)
  const [indice, setIndice] = useState(0)
  const [encima, setEncima] = useState(false)
  const [enFoco, setEnFoco] = useState(false)
  const [movimientoReducido] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const arrastre = useRef({ inicio: null, movido: false })
  const total = campanas.length
  const avanza = !movimientoReducido && !encima && !enFoco

  useEffect(() => {
    if (!avanza) return
    const reloj = setInterval(() => setIndice(i => (i + 1) % total), intervalo)
    return () => clearInterval(reloj)
  }, [avanza, total])

  const mover = paso => setIndice(i => (i + paso + total) % total)

  return (
    <section className="carrusel" aria-roledescription="carrusel" aria-label="Promociones"
      onMouseEnter={() => setEncima(true)} onMouseLeave={() => setEncima(false)}
      onFocus={() => setEnFoco(true)}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setEnFoco(false) }}
      onPointerDown={e => { arrastre.current = { inicio: e.clientX, movido: false } }}
      onPointerUp={e => {
        const { inicio } = arrastre.current
        if (inicio === null) return
        const distancia = e.clientX - inicio
        arrastre.current = { inicio: null, movido: Math.abs(distancia) > 10 }
        if (Math.abs(distancia) > 60) mover(distancia < 0 ? 1 : -1)
      }}
      onClickCapture={e => { if (arrastre.current.movido) e.preventDefault() }}>
      <div className="carrusel-pista" style={{ transform: `translateX(-${indice * 100}%)` }} aria-live={avanza ? 'off' : 'polite'}>
        {campanas.map((c, i) => {
          const foto = fotos.datos?.[i]
          return (
            <div key={c.id} className={`carrusel-diapositiva tema-${c.tema}`} role="group" aria-roledescription="diapositiva"
              aria-label={`${i + 1} de ${total}: ${c.titulo}`} inert={i !== indice}>
              <Link className="carrusel-enlace contenedor" to={`/catalogo?q=${encodeURIComponent(c.busqueda)}`} draggable="false">
                <span className="carrusel-texto">
                  <span className="carrusel-etiqueta">{c.etiqueta}</span>
                  <span className="carrusel-titulo">{c.titulo}</span>
                  <span className="carrusel-bajada">{c.texto}</span>
                  <span className="carrusel-accion">{c.accion}</span>
                </span>
                <span className="carrusel-arte">
                  {c.portada
                    ? <img className="arte-portada" src={portada} alt="" fetchPriority="high" draggable="false" />
                    : <span className="arte-circulo">{foto && <FotoProducto producto={foto} prioritaria={i === 1} />}</span>}
                </span>
              </Link>
            </div>
          )
        })}
      </div>
      <button type="button" className="carrusel-flecha anterior" aria-label="Diapositiva anterior" onClick={() => mover(-1)}><Flecha direccion="anterior" /></button>
      <button type="button" className="carrusel-flecha siguiente" aria-label="Diapositiva siguiente" onClick={() => mover(1)}><Flecha direccion="siguiente" /></button>
      <div className="carrusel-controles">
        <div className="carrusel-puntos" role="group" aria-label="Elegir diapositiva">
          {campanas.map((c, i) => <button key={c.id} type="button" aria-label={`Ir a ${c.titulo}`}
            aria-current={i === indice ? 'true' : undefined} onClick={() => setIndice(i)} />)}
        </div>
      </div>
    </section>
  )
}

export default function Inicio() {
  useTitulo()
  const publicaciones = useConsulta(listarProductos)
  const rubros = useConsulta(categorias)
  const grupos = articulosPorCategoria(publicaciones.datos ?? [])
  const destacados = [...grupos.values()].map(items => items[0]).slice(0, 6)
  const elegidos = new Set(destacados.map(p => p.id))
  const baratos = [...grupos.values()].flat().filter(p => !elegidos.has(p.id))
    .sort((a, b) => a.precioCentavos - b.precioCentavos).slice(0, 6)

  return (
    <>
      <h1 className="visualmente-oculto">cilsa·tienda: catálogo, categorías y ofertas</h1>
      <Carrusel />

      <section className="panel" aria-labelledby="tit-categorias">
        <div className="titulo-seccion"><h2 id="tit-categorias">Categorías</h2><Link to="/categorias">Ver todas</Link></div>
        <Resultado consulta={rubros} recurso="las categorías" esqueleto={<EsqueletoCategorias />}>
          {lista => lista.length ? <ul className="atajos-categorias">{lista.map(c => (
            <li key={c.id}><Link to={`/catalogo?categoriaId=${c.id}`}>
              <span className="circulo-categoria">{grupos.get(c.id)?.[0] && <FotoProducto producto={grupos.get(c.id)[0]} />}</span>
              {nombreCategoria(c.nombre)}
            </Link></li>
          ))}</ul> : <p className="estado">Todavía no hay categorías.</p>}
        </Resultado>
      </section>

      <Resultado consulta={publicaciones} recurso="los productos" esqueleto={<section className="panel">
        <div className="titulo-seccion"><h2>Destacados</h2></div><EsqueletoTarjetas />
      </section>}>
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
