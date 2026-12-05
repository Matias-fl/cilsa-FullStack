import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Cuotas, FotoProducto, Precio } from '../components/Productos'
import Resultado from '../components/Resultado'
import { useCarrito } from '../hooks/useCarrito'
import { useConsulta } from '../hooks/useConsulta'
import { categorias } from '../services/categorias'
import { producto, productos } from '../services/productos'
import { nombreCategoria } from '../utils/catalogo'
import { mensajeDeError } from '../utils/formato'

function OtrasPublicaciones({ item }) {
  const consultar = useCallback(signal => productos({ q: item.nombre, categoriaId: item.categoriaId, porPagina: 100 }, signal)
    .then(({ items }) => items), [item.nombre, item.categoriaId])
  const consulta = useConsulta(consultar)
  return <Resultado consulta={consulta} recurso="las publicaciones">
    {items => {
      const otras = items.filter(p => p.id !== item.id && p.nombre === item.nombre && p.imagenUrl === item.imagenUrl)
      return otras.length > 0 && <section className="panel" aria-labelledby="tit-otras">
        <h2 id="tit-otras" className="subtitulo">Otras publicaciones de este artículo</h2>
        <ul className="lista-otras">{otras.map(p => <li key={p.id}>
          <Link to={`/productos/${p.id}`}>Vendedor {p.vendedorId} · {p.stock ? `${p.stock} disponibles` : 'Agotado'}</Link>
          <strong><Precio centavos={p.precioCentavos} /></strong>
        </li>)}</ul>
      </section>
    }}
  </Resultado>
}

function Compra({ item }) {
  const { agregar, carrito } = useCarrito()
  const navegar = useNavigate()
  const [cantidad, setCantidad] = useState(1)
  const [estado, setEstado] = useState({ ocupado: false, mensaje: null, error: null })
  const enCarrito = carrito?.items.find(i => i.producto.id === item.id)?.cantidad ?? 0
  const disponible = Math.max(0, item.stock - enCarrito)
  const opciones = Array.from({ length: Math.min(disponible, 10) }, (_, i) => i + 1)

  async function sumarAlCarrito(irAlCarrito) {
    setEstado({ ocupado: true, mensaje: null, error: null })
    try {
      await agregar(item.id, cantidad)
      if (irAlCarrito) return navegar('/carrito')
      setEstado({ ocupado: false, error: null,
        mensaje: `Agregaste ${cantidad} ${cantidad === 1 ? 'unidad' : 'unidades'} al carrito.` })
      setCantidad(1)
    } catch (error) {
      setEstado({ ocupado: false, mensaje: null, error: mensajeDeError(error) })
    }
  }

  if (item.stock === 0) {
    return <aside className="caja-compra" aria-label="Comprar">
      <strong>Sin stock</strong>
      <p className="texto-apagado">Este producto está agotado. Buscá otras publicaciones del mismo artículo.</p>
    </aside>
  }

  return (
    <aside className="caja-compra" aria-label="Comprar">
      <strong>Stock disponible</strong>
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
      <small className="texto-apagado">Compra ficticia: no se realizan cobros.</small>
    </aside>
  )
}

export default function DetalleProducto() {
  const { id } = useParams()
  const consultar = useCallback(signal => producto(id, signal), [id])
  const consulta = useConsulta(consultar)
  const rubros = useConsulta(categorias)
  return (
    <Resultado consulta={consulta} recurso="el producto">
      {item => {
        const rubro = rubros.datos?.find(c => c.id === item.categoriaId)
        return <>
          <nav className="migas" aria-label="Ubicación">
            <Link to="/catalogo">Catálogo</Link>
            {rubro && <><span aria-hidden="true">›</span><Link to={`/catalogo?categoriaId=${rubro.id}`}>{nombreCategoria(rubro.nombre)}</Link></>}
          </nav>
          <article className="panel ficha-producto">
            <div className="ficha-foto foto-producto"><FotoProducto producto={item} prioritaria /></div>
            <div className="ficha-info">
              <span className="texto-apagado">{rubro ? nombreCategoria(rubro.nombre) : 'Producto'} · Vendedor {item.vendedorId}</span>
              <h1>{item.nombre}</h1>
              <strong className="precio-grande"><Precio centavos={item.precioCentavos} /></strong>
              {item.stock > 0 && <Cuotas centavos={item.precioCentavos} />}
              <h2 className="subtitulo">Descripción</h2>
              <p className="descripcion">{item.descripcion}</p>
            </div>
            <Compra item={item} />
          </article>
          <OtrasPublicaciones item={item} />
        </>
      }}
    </Resultado>
  )
}
