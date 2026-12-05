export default function Resultado({ consulta, recurso, children }) {
  if (consulta.error) {
    return <div role="status"><p>No pudimos cargar {recurso}.</p><button onClick={consulta.reintentar}>Reintentar</button></div>
  }
  if (consulta.datos === null) return <p role="status">Cargando {recurso}…</p>
  return children(consulta.datos)
}
