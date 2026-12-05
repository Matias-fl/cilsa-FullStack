import { sinConexion } from '../utils/formato'

export default function ErrorCarga({ error, recurso, onReintentar }) {
  const caido = sinConexion(error)
  return (
    <div className="panel estado error-carga" role="alert">
      <span className="error-icono" aria-hidden="true">{caido ? '⚡' : '!'}</span>
      <h2>{caido ? 'No pudimos conectarnos con la tienda' : `No pudimos cargar ${recurso}`}</h2>
      <p>{caido
        ? 'El servidor no responde en este momento. Revisá tu conexión y probá de nuevo en unos segundos.'
        : 'Ocurrió un problema al traer la información. Probá de nuevo.'}</p>
      {onReintentar && <button type="button" className="boton-secundario" onClick={onReintentar}>Reintentar</button>}
    </div>
  )
}
