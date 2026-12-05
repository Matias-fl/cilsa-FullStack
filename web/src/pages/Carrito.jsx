import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Cantidad from '../components/Cantidad'
import { FotoProducto, Precio } from '../components/Productos'
import { useCarrito } from '../hooks/useCarrito'
import { confirmarCompra } from '../services/compras'
import { mensajeDeError } from '../utils/formato'

function ItemCarrito({ item, ocupado, onOperar }) {
  const { producto, cantidad, subtotalCentavos } = item
  const { cambiar, quitar } = useCarrito()
  return (
    <li className="item-carrito">
      <Link className="foto-producto miniatura" to={`/productos/${producto.id}`} tabIndex={-1} aria-hidden="true">
        <FotoProducto producto={producto} />
      </Link>
      <div className="item-datos">
        <Link className="item-nombre" to={`/productos/${producto.id}`}>{producto.nombre}</Link>
        <span className="texto-apagado"><Precio centavos={producto.precioCentavos} /> c/u</span>
        <button type="button" className="enlace" disabled={ocupado}
          onClick={() => onOperar(producto.id, () => quitar(producto.id))}>Eliminar</button>
      </div>
      <div className="item-cantidad">
        <Cantidad valor={cantidad} maximo={producto.stock} nombre={producto.nombre} ocupado={ocupado}
          onCambiar={nueva => onOperar(producto.id, () => cambiar(producto.id, nueva))} />
        <span className="texto-apagado">{producto.stock} disp.</span>
      </div>
      <strong className="item-subtotal"><Precio centavos={subtotalCentavos} /></strong>
    </li>
  )
}

export default function Carrito() {
  const { carrito, error, recargar, unidades, vaciar } = useCarrito()
  const navegar = useNavigate()
  const [ocupado, setOcupado] = useState(false)
  const [aviso, setAviso] = useState(null)

  async function operar(productoId, operacion) {
    setOcupado(true)
    setAviso(null)
    try {
      await operacion()
    } catch (e) {
      setAviso({ productoId, mensaje: mensajeDeError(e) })
    } finally {
      setOcupado(false)
    }
  }

  async function confirmar() {
    setOcupado(true)
    setAviso(null)
    try {
      const compra = await confirmarCompra()
      vaciar()
      navegar(`/compras/${compra.id}`, { state: { recienConfirmada: true } })
    } catch (e) {
      setAviso({ mensaje: mensajeDeError(e) })
      recargar()
      setOcupado(false)
    }
  }

  if (error) return <div className="panel estado" role="alert">
    <p>No pudimos cargar tu carrito.</p>
    <button type="button" className="boton-secundario" onClick={recargar}>Reintentar</button>
  </div>
  if (!carrito) return <p className="estado" role="status">Cargando tu carrito…</p>
  if (!carrito.items.length) return <div className="panel estado">
    <h1>Tu carrito está vacío</h1>
    <p>Sumá productos desde el catálogo para comprarlos.</p>
    <Link className="boton-primario" to="/catalogo">Descubrir productos</Link>
  </div>

  return (
    <div className="carrito">
      <section className="panel carrito-lista" aria-labelledby="tit-carrito">
        <h1 id="tit-carrito" className="carrito-titulo">Carrito ({unidades})</h1>
        {aviso && <p className="aviso aviso-error" role="alert">{aviso.mensaje}</p>}
        <ul className="items-carrito">
          {carrito.items.map(item => <ItemCarrito key={item.producto.id} item={item} ocupado={ocupado} onOperar={operar} />)}
        </ul>
      </section>

      <aside className="panel resumen" aria-labelledby="tit-resumen">
        <h2 id="tit-resumen">Resumen de compra</h2>
        <div className="resumen-fila"><span>Productos ({unidades})</span><span><Precio centavos={carrito.totalCentavos} /></span></div>
        <div className="resumen-fila texto-apagado"><span>Cargos</span><span>Sin cargo</span></div>
        <div className="resumen-total"><span>Total</span><strong><Precio centavos={carrito.totalCentavos} /></strong></div>
        <button type="button" className="boton-primario" disabled={ocupado} onClick={confirmar}>
          {ocupado ? 'Procesando…' : 'Confirmar compra'}
        </button>
        <Link className="enlace centrado" to="/catalogo">Seguir comprando</Link>
      </aside>
    </div>
  )
}
