import { useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Productos from '../components/Productos'
import Resultado from '../components/Resultado'
import { useConsulta } from '../hooks/useConsulta'
import { productos } from '../services/productos'
import { ofertasPorArticulo } from '../utils/catalogo'

export default function Catalogo() {
  const [params] = useSearchParams()
  const q = params.get('q')?.trim()
  const categoriaId = params.get('categoriaId')
  const listar = useCallback(signal => productos({ q, categoriaId }, signal), [q, categoriaId])
  const consulta = useConsulta(listar)
  return (
    <>
      <div className="titulo-seccion">
        <h1>{q ? `Resultados para “${q}”` : 'Catálogo'}</h1>
        {(q || categoriaId) && <Link to="/catalogo">Quitar filtros</Link>}
      </div>
      <Resultado consulta={consulta} recurso="los productos">
        {items => <Productos items={ofertasPorArticulo(items).map(([principal]) => principal)} />}
      </Resultado>
    </>
  )
}
