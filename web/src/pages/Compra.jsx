import { useCallback } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Cargando, EsqueletoLista } from '../components/Cargando'
import ErrorCarga from '../components/ErrorCarga'
import { FotoProducto, Precio } from '../components/Productos'
import { useConsulta } from '../hooks/useConsulta'
import { compra } from '../services/compras'
import { formatearFecha, noEncontrado } from '../utils/formato'
import { useTitulo } from '../hooks/useTitulo'

export default function Compra() {
  const { id } = useParams()
  useTitulo(`Compra N.º ${id}`)
  const { state } = useLocation()
  const consultar = useCallback(signal => compra(id, signal), [id])
  const consulta = useConsulta(consultar)

  if (consulta.error && !noEncontrado(consulta.error)) {
    return <ErrorCarga error={consulta.error} recurso="la compra" onReintentar={consulta.reintentar} />
  }
  if (consulta.error) return <div className="panel estado" role="alert">
    <h1>No encontramos esta compra</h1>
    <p>Puede que no exista o que sea de otra cuenta.</p>
    <Link className="boton-secundario" to="/compras">Ver mis compras</Link>
  </div>
  if (!consulta.datos) return <Cargando recurso="la compra">
    <section className="panel"><EsqueletoLista cantidad={2} /></section>
  </Cargando>

  const { detalles, totalCentavos, fecha } = consulta.datos
  return (
    <div className="comprobante">
      <section className="cabecera-comprobante" role={state?.recienConfirmada ? 'status' : undefined}>
        <span className="tilde" aria-hidden="true">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        </span>
        <div>
          <h1>{state?.recienConfirmada ? '¡Listo! Tu compra fue confirmada' : `Compra N.º ${consulta.datos.id}`}</h1>
          <p className="texto-apagado">{state?.recienConfirmada && `Compra N.º ${consulta.datos.id} · `}{formatearFecha(fecha)}</p>
        </div>
      </section>

      <section className="panel" aria-labelledby="tit-detalle">
        <h2 id="tit-detalle" className="subtitulo">Detalle de la compra</h2>
        <ul className="lista-detalle">
          {detalles.map(d => <li key={d.productoId}>
            <Link className="foto-producto miniatura" to={`/productos/${d.productoId}`} tabIndex={-1} aria-hidden="true">
              <FotoProducto producto={d} />
            </Link>
            <span>
              <Link to={`/productos/${d.productoId}`}>{d.nombre}</Link>
              <span className="texto-apagado bloque">
                {d.cantidad} {d.cantidad === 1 ? 'unidad' : 'unidades'} × <Precio centavos={d.precioUnitarioCentavos} />
              </span>
            </span>
            <strong><Precio centavos={d.subtotalCentavos} /></strong>
          </li>)}
        </ul>
        <div className="resumen-total"><span>Total</span><strong><Precio centavos={totalCentavos} /></strong></div>
      </section>

      <div className="acciones">
        <Link className="boton-primario" to="/catalogo">Seguir comprando</Link>
        <Link className="boton-secundario" to="/compras">Ver todas mis compras</Link>
      </div>
      <p className="texto-apagado">Compra ficticia: se descontó el stock y se guardaron los precios del momento.</p>
    </div>
  )
}
