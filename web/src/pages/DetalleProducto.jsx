import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import CarruselHorizontal from '../components/CarruselHorizontal'
import { Cuotas, FotoProducto, Precio } from '../components/Productos'
import { EsqueletoFicha } from '../components/Cargando'
import Resultado from '../components/Resultado'
import { useCarrito } from '../hooks/useCarrito'
import { useConsulta } from '../hooks/useConsulta'
import { useSesion } from '../hooks/useSesion'
import { categorias } from '../services/categorias'
import { producto, productos } from '../services/productos'
import { nombreCategoria } from '../utils/catalogo'
import { formatearPrecio, mensajeDeError, noEncontrado } from '../utils/formato'
import { useTitulo } from '../hooks/useTitulo'

const pocasUnidades = 5

function FotoConZoom({ item }) {
  const contenedor = useRef(null)
  function seguir(evento) {
    const caja = contenedor.current.getBoundingClientRect()
    contenedor.current.style.setProperty('--x', `${((evento.clientX - caja.left) / caja.width) * 100}%`)
    contenedor.current.style.setProperty('--y', `${((evento.clientY - caja.top) / caja.height) * 100}%`)
  }
  return (
    <div ref={contenedor} className="ficha-foto foto-producto foto-zoom" onMouseMove={seguir}>
      <FotoProducto producto={item} prioritaria />
    </div>
  )
}

function Compartir() {
  const [copiado, setCopiado] = useState(false)
  async function copiar() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2500)
    } catch {
      setCopiado(false)
    }
  }
  return (
    <button type="button" className="boton-compartir" onClick={copiar}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1" /><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" />
      </svg>
      <span role="status">{copiado ? 'Enlace copiado' : 'Compartir'}</span>
    </button>
  )
}

function Compra({ item, mejorPrecio, hayOtras }) {
  const { agregar, carrito } = useCarrito()
  const { usuario } = useSesion()
  const { pathname, state } = useLocation()
  const navegar = useNavigate()
  const [cantidad, setCantidad] = useState(1)
  const [estado, setEstado] = useState({ ocupado: false, mensaje: null, error: null })
  const retomada = useRef(false)
  const enCarrito = carrito?.items.find(i => i.producto.id === item.id)?.cantidad ?? 0
  const disponible = Math.max(0, item.stock - enCarrito)
  const opciones = Array.from({ length: Math.min(disponible, 10) }, (_, i) => i + 1)

  async function sumarAlCarrito(irAlCarrito, unidades = cantidad) {
    if (!usuario) {
      const accion = { productoId: item.id, cantidad: unidades, irAlCarrito }
      return navegar('/ingresar', { state: { desde: pathname, accion } })
    }
    setEstado({ ocupado: true, mensaje: null, error: null })
    try {
      await agregar(item.id, unidades)
      if (irAlCarrito) return navegar('/carrito')
      setEstado({ ocupado: false, error: null,
        mensaje: `Agregaste ${unidades} ${unidades === 1 ? 'unidad' : 'unidades'} al carrito.` })
      setCantidad(1)
    } catch (error) {
      setEstado({ ocupado: false, mensaje: null, error: mensajeDeError(error) })
    }
  }

  // Al volver de ingresar, completa la acción que quedó pendiente. El ref evita repetirla
  // (StrictMode ejecuta los efectos dos veces) y se borra el state para que no vuelva al recargar.
  const pendiente = state?.accion
  useEffect(() => {
    if (!usuario || retomada.current || pendiente?.productoId !== item.id) return
    retomada.current = true
    navegar(pathname, { replace: true, state: null })
    sumarAlCarrito(pendiente.irAlCarrito, pendiente.cantidad)
  })

  if (item.stock === 0) {
    return <aside className="caja-compra" aria-label="Comprar">
      <strong className="estado-stock agotado">Sin stock</strong>
      {hayOtras ? <>
        <p className="texto-apagado">Esta publicación está agotada. Mirá las otras publicaciones del mismo artículo.</p>
        <a className="boton-secundario" href="#tit-otras">Ver otras publicaciones</a>
      </> : <p className="texto-apagado">Esta publicación está agotada.</p>}
    </aside>
  }

  return (
    <aside className="caja-compra" aria-label="Comprar">
      {mejorPrecio && <span className="insignia-mejor-precio">Mejor precio</span>}
      <strong className="estado-stock">Stock disponible</strong>
      {item.stock <= pocasUnidades && <p className="aviso aviso-alerta">¡Últimas {item.stock} {item.stock === 1 ? 'unidad' : 'unidades'}!</p>}
      {disponible > 0 ? <>
        <label className="campo">Cantidad
          <select value={cantidad} onChange={e => setCantidad(Number(e.target.value))} disabled={estado.ocupado}>
            {opciones.map(n => <option key={n} value={n}>{n} {n === 1 ? 'unidad' : 'unidades'}</option>)}
          </select>
        </label>
        <span className="texto-apagado">
          ({item.stock} disponibles{enCarrito > 0 ? `, ${enCarrito} ya en tu carrito` : ''})
        </span>
        <button type="button" className="boton-primario" disabled={estado.ocupado} onClick={() => sumarAlCarrito(true)}>Comprar ahora</button>
        <button type="button" className="boton-secundario" disabled={estado.ocupado} onClick={() => sumarAlCarrito(false)}>Agregar al carrito</button>
      </> : <p className="aviso aviso-exito">Ya tenés en el carrito todas las unidades disponibles ({item.stock}).</p>}
      {estado.mensaje && <p className="aviso aviso-exito" role="status">{estado.mensaje} <Link to="/carrito">Ver carrito</Link></p>}
      {estado.error && <p className="aviso aviso-error" role="alert">{estado.error}</p>}
      <ul className="garantias">
        <li>Vendido por <strong>{item.vendedorNombre}</strong></li>
        {item.precioCentavos >= 300 && <li>Pagás en 3 cuotas sin interés</li>}
        <li>Compra ficticia: no se realizan cobros</li>
      </ul>
    </aside>
  )
}

function Ofertas({ ofertas, actualId }) {
  if (ofertas.length < 2) return null
  const minimo = Math.min(...ofertas.map(o => o.precioCentavos))
  return (
    <section className="panel" aria-labelledby="tit-otras">
      <div className="titulo-seccion">
        <h2 id="tit-otras">Otras publicaciones de este artículo</h2>
        <span className="texto-apagado">{ofertas.length} vendedores · desde {formatearPrecio(minimo)}</span>
      </div>
      <CarruselHorizontal etiqueta="Publicaciones de otros vendedores">
        {ofertas.map(o => {
          const actual = o.id === actualId
          return (
            <li key={o.id}>
              <Link className={`tarjeta-oferta${actual ? ' actual' : ''}`} to={`/productos/${o.id}`}
                aria-current={actual ? 'page' : undefined}>
                <span className="foto-producto oferta-foto"><FotoProducto producto={o} /></span>
                <span className="oferta-datos">
                  <span className="oferta-etiquetas">
                    {o.precioCentavos === minimo && <span className="insignia-mejor-precio">Mejor precio</span>}
                    {actual && <span className="insignia-actual">Estás viendo</span>}
                  </span>
                  <strong className="precio"><Precio centavos={o.precioCentavos} /></strong>
                  <Cuotas centavos={o.precioCentavos} />
                  <span className="oferta-vendedor">{o.vendedorNombre}</span>
                  {o.stock > 0
                    ? <span className="texto-apagado">{o.stock} disponibles</span>
                    : <span className="etiqueta-agotado">Agotado</span>}
                </span>
              </Link>
            </li>
          )
        })}
      </CarruselHorizontal>
    </section>
  )
}

function Relacionados({ item, nombreRubro }) {
  const consultar = useCallback(signal => productos({ categoriaId: item.categoriaId, conStock: true, porPagina: 40 }, signal)
    .then(({ items }) => items), [item.categoriaId])
  const consulta = useConsulta(consultar)
  const vistos = new Set([item.nombre])
  const lista = (consulta.datos ?? []).filter(p => !vistos.has(p.nombre) && vistos.add(p.nombre)).slice(0, 12)
  if (!lista.length) return null
  return (
    <section className="panel" aria-labelledby="tit-relacionados">
      <div className="titulo-seccion">
        <h2 id="tit-relacionados">Más productos de {nombreRubro ?? 'esta categoría'}</h2>
        <Link to={`/catalogo?categoriaId=${item.categoriaId}`}>Ver todos</Link>
      </div>
      <CarruselHorizontal etiqueta="Carrusel de productos relacionados">
        {lista.map(p => (
          <li key={p.id}>
            <Link className="tarjeta-producto tarjeta-relacionada" to={`/productos/${p.id}`}>
              <span className="foto-producto"><FotoProducto producto={p} /></span>
              <span className="datos-producto">
                <span className="nombre-producto">{p.nombre}</span>
                <strong className="precio"><Precio centavos={p.precioCentavos} /></strong>
                <Cuotas centavos={p.precioCentavos} />
              </span>
            </Link>
          </li>
        ))}
      </CarruselHorizontal>
    </section>
  )
}

function Ficha({ item }) {
  const rubros = useConsulta(categorias)
  const consultarOfertas = useCallback(signal => productos({ q: item.nombre, categoriaId: item.categoriaId, porPagina: 100 }, signal)
    .then(({ items }) => items), [item.nombre, item.categoriaId])
  const publicaciones = useConsulta(consultarOfertas)
  const rubro = rubros.datos?.find(c => c.id === item.categoriaId)
  const nombreRubro = rubro ? nombreCategoria(rubro.nombre) : undefined
  const ofertas = (publicaciones.datos ?? [])
    .filter(p => p.nombre === item.nombre && p.imagenUrl === item.imagenUrl)
    .sort((a, b) => a.precioCentavos - b.precioCentavos || a.id - b.id)
  const otrasConStock = ofertas.filter(o => o.id !== item.id && o.stock > 0)
  const masBarata = otrasConStock.find(o => o.precioCentavos < item.precioCentavos)
  const mejorPrecio = ofertas.length > 1 && !masBarata

  return (
    <>
      <nav className="migas" aria-label="Ubicación">
        <Link to="/catalogo">Catálogo</Link>
        {rubro && <><span aria-hidden="true">›</span><Link to={`/catalogo?categoriaId=${rubro.id}`}>{nombreRubro}</Link></>}
        <span aria-hidden="true">›</span><span aria-current="page">{item.nombre}</span>
      </nav>

      <article className="panel ficha-producto">
        <FotoConZoom item={item} />
        <div className="ficha-info">
          <div className="ficha-encabezado">
            <span className="texto-apagado">{nombreRubro ?? 'Producto'} · {item.vendedorNombre}</span>
            <Compartir />
          </div>
          <h1>{item.nombre}</h1>
          <strong className="precio-grande"><Precio centavos={item.precioCentavos} /></strong>
          {item.stock > 0 && <Cuotas centavos={item.precioCentavos} />}
          {masBarata && <a className="aviso-ofertas" href="#tit-otras">
            Hay {ofertas.length} publicaciones de este artículo desde {formatearPrecio(masBarata.precioCentavos)}
          </a>}
        </div>
        <Compra item={item} mejorPrecio={mejorPrecio} hayOtras={ofertas.length > 1} />
        <div className="ficha-detalle">
          <h2 className="subtitulo">Descripción</h2>
          <p className="descripcion">{item.descripcion}</p>
          <h2 className="subtitulo">Características</h2>
          <table className="caracteristicas">
            <tbody>
              <tr><th scope="row">Código</th><td>{item.codigo}</td></tr>
              {nombreRubro && <tr><th scope="row">Categoría</th><td>{nombreRubro}</td></tr>}
              <tr><th scope="row">Vendedor</th><td>{item.vendedorNombre}</td></tr>
              <tr><th scope="row">Stock</th><td>{item.stock > 0 ? `${item.stock} unidades` : 'Agotado'}</td></tr>
              {ofertas.length > 1 && <tr><th scope="row">Publicaciones</th><td>{ofertas.length} vendedores ofrecen este artículo</td></tr>}
            </tbody>
          </table>
        </div>
      </article>

      <Ofertas ofertas={ofertas} actualId={item.id} />
      <Relacionados item={item} nombreRubro={nombreRubro} />
    </>
  )
}

function NoDisponible() {
  return (
    <section className="panel estado">
      <h1>Esta publicación no está disponible</h1>
      <p>Puede que se haya dado de baja o que el enlace esté incompleto.</p>
      <Link className="boton-primario" to="/catalogo">Ver el catálogo</Link>
    </section>
  )
}

export default function DetalleProducto() {
  const { id } = useParams()
  const consultar = useCallback(signal => producto(id, signal), [id])
  const consulta = useConsulta(consultar)
  useTitulo(consulta.datos?.nombre ?? 'Producto')
  if (noEncontrado(consulta.error)) return <NoDisponible />
  return (
    <Resultado consulta={consulta} recurso="el producto" esqueleto={<EsqueletoFicha />}>
      {item => <Ficha key={item.id} item={item} />}
    </Resultado>
  )
}
