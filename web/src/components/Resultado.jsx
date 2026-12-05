import { Cargando } from './Cargando'
import ErrorCarga from './ErrorCarga'

export default function Resultado({ consulta, recurso, esqueleto, children }) {
  if (consulta.error) return <ErrorCarga error={consulta.error} recurso={recurso} onReintentar={consulta.reintentar} />
  if (consulta.datos === null) return <Cargando recurso={recurso}>{esqueleto}</Cargando>
  return children(consulta.datos)
}
