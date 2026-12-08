import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Cantidad from '../components/Cantidad'
import { Cargando, EsqueletoLista } from '../components/Cargando'
import ErrorCarga from '../components/ErrorCarga'
import Modal from '../components/Modal'
import { FotoProducto, Precio } from '../components/Productos'
import { useCarrito } from '../hooks/useCarrito'
import { confirmarCompra } from '../services/compras'
import { mensajeDeError } from '../utils/formato'
import { useTitulo } from '../hooks/useTitulo'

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

const maximoEnResumen = 4

function ResumenModal({ carrito, unidades }) {
  const visibles = carrito.items.slice(0, maximoEnResumen)
  const resto = carrito.items.length - visibles.length
  return (
    <>
      <p>Vas a comprar {unidades} {unidades === 1 ? 'unidad' : 'unidades'} por un total de <strong><Precio centavos={carrito.totalCentavos} /></strong>.</p>
      <ul className="modal-lista">
        {visibles.map(({ producto, cantidad, subtotalCentavos }) => <li key={producto.id}>
          <span>{cantidad} × {producto.nombre}</span><Precio centavos={subtotalCentavos} />
        </li>)}
        {resto > 0 && <li className="texto-apagado">y {resto} {resto === 1 ? 'producto más' : 'productos más'}</li>}
      </ul>
      <p className="texto-apagado modal-nota">Es una compra ficticia: no se realizan cobros, pero se descuenta el stock.</p>
    </>
  )
}

export default function Carrito() {
  useTitulo('Carrito')
  const { carrito, error, recargar, unidades, vaciar, limpiar } = useCarrito()
  const navegar = useNavigate()
  const [ocupado, setOcupado] = useState(false)
  const [aviso, setAviso] = useState(null)
  const [dialogo, setDialogo] = useState(null)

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

  function cerrarDialogo() {
    if (!ocupado) setDialogo(null)
  }

  async function confirmar() {
    setOcupado(true)
    setAviso(null)
    try {
      const compra = await confirmarCompra()
      limpiar()
      navegar(`/compras/${compra.id}`, { state: { recienConfirmada: true } })
    } catch (e) {
      setAviso({ mensaje: mensajeDeError(e) })
      setDialogo(null)
      recargar()
      setOcupado(false)
    }
  }

  async function vaciarCarrito() {
    setOcupado(true)
    setAviso(null)
    try {
      await vaciar()
    } catch (e) {
      setAviso({ mensaje: mensajeDeError(e) })
    } finally {
      setOcupado(false)
      setDialogo(null)
    }
  }

  if (error) return <ErrorCarga error={error} recurso="tu carrito" onReintentar={recargar} />
  if (!carrito) return <Cargando recurso="tu carrito">
    <section className="panel carrito-lista"><EsqueletoLista cantidad={3} /></section>
  </Cargando>
  if (!carrito.items.length) return <div className="panel estado">
    <h1>Tu carrito está vacío</h1>
    <p>Sumá productos desde el catálogo para comprarlos.</p>
    <Link className="boton-primario" to="/catalogo">Descubrir productos</Link>
  </div>

  return (
    <div className="carrito">
      <section className="panel carrito-lista" aria-labelledby="tit-carrito">
        <div className="carrito-cabecera">
          <h1 id="tit-carrito" className="carrito-titulo">Carrito ({unidades})</h1>
          <button type="button" className="enlace enlace-peligro" disabled={ocupado} onClick={() => setDialogo('vaciar')}>
            Vaciar carrito
          </button>
        </div>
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
        <button type="button" className="boton-primario" disabled={ocupado} onClick={() => setDialogo('comprar')}>
          Confirmar compra
        </button>
        <Link className="enlace centrado" to="/catalogo">Seguir comprando</Link>
      </aside>

      <Modal abierto={dialogo === 'comprar'} titulo="¿Confirmás la compra?" onCerrar={cerrarDialogo} acciones={<>
        <button type="button" className="boton-secundario" disabled={ocupado} onClick={cerrarDialogo}>Revisar carrito</button>
        <button type="button" className="boton-primario" disabled={ocupado} onClick={confirmar}>
          {ocupado ? 'Procesando…' : 'Sí, confirmar compra'}
        </button>
      </>}>
        <ResumenModal carrito={carrito} unidades={unidades} />
      </Modal>

      <Modal abierto={dialogo === 'vaciar'} titulo="¿Vaciar el carrito?" onCerrar={cerrarDialogo} acciones={<>
        <button type="button" className="boton-secundario" disabled={ocupado} onClick={cerrarDialogo}>Cancelar</button>
        <button type="button" className="boton-primario boton-peligro" disabled={ocupado} onClick={vaciarCarrito}>
          {ocupado ? 'Vaciando…' : 'Sí, vaciar'}
        </button>
      </>}>
        <p>Se van a quitar {carrito.items.length === 1 ? 'el producto' : `los ${carrito.items.length} productos`} del carrito. Esta acción no se puede deshacer.</p>
      </Modal>
    </div>
  )
}
