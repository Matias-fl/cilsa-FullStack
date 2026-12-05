export default function Resultado({ consulta, recurso, children }) {
  if (consulta.error) {
    return <div className="estado" role="alert">
      <p>No pudimos cargar {recurso}.</p>
      <button type="button" className="boton-secundario" onClick={consulta.reintentar}>Reintentar</button>
    </div>
  }
  if (consulta.datos === null) return <p className="estado" role="status">Cargando {recurso}…</p>
  return children(consulta.datos)
}
