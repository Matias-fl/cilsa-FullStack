import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import { producto, productos } from '../services/productos'
import { useConsulta } from '../hooks/useConsulta'
import Resultado from '../components/Resultado'
import { FotoProducto, Precio } from '../components/Productos'

function OtrasPublicaciones({ item }) {
  const consultar = useCallback(signal => productos({ q: item.nombre, categoriaId: item.categoriaId, porPagina: 100 }, signal)
    .then(({ items }) => items),
    [item.nombre, item.categoriaId])
  const consulta = useConsulta(consultar)
  return <Resultado consulta={consulta} recurso="las publicaciones">
    {items => {
      const otras = items.filter(p => p.id !== item.id && p.nombre === item.nombre && p.imagenUrl === item.imagenUrl)
      return otras.length > 0 && <details>
        <summary>Otras publicaciones de este artículo ({otras.length})</summary>
        <ul>{otras.map(p => <li key={p.id}><Link to={`/productos/${p.id}`}>
          Publicación {p.id} · Vendedor {p.vendedorId} · <Precio centavos={p.precioCentavos} />
          {p.stock === 0 && ' · Agotado'}
        </Link></li>)}</ul>
      </details>
    }}
  </Resultado>
}

export default function DetalleProducto() {
  const { id } = useParams()
  const consultar = useCallback(signal => producto(id, signal), [id])
  const consulta = useConsulta(consultar)
  return (
    <>
      <Link to="/catalogo">← Volver al catálogo</Link>
      <Resultado consulta={consulta} recurso="el producto">
        {item => (
          <article className="detalle-producto">
            <div className="foto-producto"><FotoProducto producto={item} prioritaria /></div>
            <div>
              <h1>{item.nombre}</h1>
              <strong className="precio-detalle"><Precio centavos={item.precioCentavos} /></strong>
              <p>{item.descripcion}</p>
              <p>{item.stock > 0 ? `Stock disponible: ${item.stock}` : 'Agotado'}</p>
              <OtrasPublicaciones item={item} />
            </div>
          </article>
        )}
      </Resultado>
    </>
  )
}
