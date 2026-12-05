import { useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Productos from '../components/Productos'
import Resultado from '../components/Resultado'
import { useConsulta } from '../hooks/useConsulta'
import { productos } from '../services/productos'
import { ofertasPorArticulo } from '../utils/catalogo'

const porPagina = 24

function Paginacion({ params, pagina, totalPaginas }) {
  if (totalPaginas <= 1) return null
  const enlace = numero => {
    const destino = new URLSearchParams(params)
    destino.set('pagina', numero)
    return `/catalogo?${destino}`
  }
  return (
    <nav className="paginacion" aria-label="Páginas del catálogo">
      {pagina > 1 ? <Link to={enlace(pagina - 1)}>← Anterior</Link> : <span />}
      <span>Página {pagina} de {totalPaginas}</span>
      {pagina < totalPaginas ? <Link to={enlace(pagina + 1)}>Siguiente →</Link> : <span />}
    </nav>
  )
}

export default function Catalogo() {
  const [params] = useSearchParams()
  const q = params.get('q')?.trim()
  const categoriaId = params.get('categoriaId')
  const pagina = Math.max(1, Number.parseInt(params.get('pagina'), 10) || 1)
  const listar = useCallback(signal => productos({ q, categoriaId, pagina, porPagina }, signal),
    [q, categoriaId, pagina])
  const consulta = useConsulta(listar)
  return (
    <>
      <div className="titulo-seccion">
        <h1>{q ? `Resultados para “${q}”` : 'Catálogo'}</h1>
        {(q || categoriaId) && <Link to="/catalogo">Quitar filtros</Link>}
      </div>
      <Resultado consulta={consulta} recurso="los productos">
        {({ items, totalPaginas }) => <>
          <Productos items={ofertasPorArticulo(items).map(([principal]) => principal)} />
          <Paginacion params={params} pagina={pagina} totalPaginas={totalPaginas} />
        </>}
      </Resultado>
    </>
  )
}
