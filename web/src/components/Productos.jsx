import { Link } from 'react-router-dom'
import { useState } from 'react'

const moneda = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' })

export function Precio({ centavos }) {
  return moneda.format(centavos / 100)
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
  if (!items.length) return <p>No se encontraron productos.</p>
  return (
    <ul className="grilla-productos">
      {items.map(item => (
        <li key={item.id}>
          <Link className="producto-card" to={`/productos/${item.id}`}>
            <div className="foto-producto"><FotoProducto producto={item} /></div>
            <div className="datos-producto">
              <span>{item.nombre}</span>
              <strong><Precio centavos={item.precioCentavos} /></strong>
              {item.stock === 0 && <small>Agotado</small>}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}
