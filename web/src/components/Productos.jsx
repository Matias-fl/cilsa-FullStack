import { Link } from 'react-router-dom'
import { useState } from 'react'
import { cuotaDe, formatearPrecio } from '../utils/formato'

export function Precio({ centavos }) {
  return formatearPrecio(centavos)
}

export function Cuotas({ centavos }) {
  if (centavos < 300) return null
  return <span className="cuotas">Mismo precio en 3 cuotas de {cuotaDe(centavos)}</span>
}

export function FotoProducto({ producto, prioritaria = false }) {
  const [fallida, setFallida] = useState(null)
  if (!producto.imagenUrl || fallida === producto.imagenUrl) {
    return <span className="foto-faltante">Imagen no disponible</span>
  }
  return <img src={producto.imagenUrl} alt="" loading={prioritaria ? 'eager' : 'lazy'}
    onError={() => setFallida(producto.imagenUrl)} />
}

export default function Productos({ items }) {
  if (!items.length) return <p className="estado">No se encontraron productos.</p>
  return (
    <ul className="grilla-productos">
      {items.map(item => (
        <li key={item.id}>
          <Link className="tarjeta-producto" to={`/productos/${item.id}`}>
            <span className="foto-producto"><FotoProducto producto={item} /></span>
            <span className="datos-producto">
              <span className="nombre-producto">{item.nombre}</span>
              <strong className="precio"><Precio centavos={item.precioCentavos} /></strong>
              {item.stock > 0 ? <Cuotas centavos={item.precioCentavos} /> : <span className="etiqueta-agotado">Agotado</span>}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
