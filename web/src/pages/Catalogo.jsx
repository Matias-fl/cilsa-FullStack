import { useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Cuotas, FotoProducto, Precio } from '../components/Productos'
import Resultado from '../components/Resultado'
import { useConsulta } from '../hooks/useConsulta'
import { categorias } from '../services/categorias'
import { productos } from '../services/productos'
import { nombreCategoria } from '../utils/catalogo'

const porPagina = 24

function enlace(params, cambios) {
  const destino = new URLSearchParams(params)
  for (const [clave, valor] of Object.entries(cambios)) {
    if (valor === undefined) destino.delete(clave)
    else destino.set(clave, valor)
  }
  const texto = destino.toString()
  return texto ? `/catalogo?${texto}` : '/catalogo'
}

function Paginacion({ params, pagina, totalPaginas }) {
  if (totalPaginas <= 1) return null
  const numeros = [...new Set([1, pagina - 1, pagina, pagina + 1, totalPaginas])]
    .filter(n => n >= 1 && n <= totalPaginas).sort((a, b) => a - b)
  return (
    <nav className="paginacion" aria-label="Páginas de resultados">
      {pagina > 1 && <Link to={enlace(params, { pagina: pagina - 1 })}>‹ Anterior</Link>}
      {numeros.map((n, i) => <span key={n} className="paginacion-grupo">
        {i > 0 && n - numeros[i - 1] > 1 && <span aria-hidden="true">…</span>}
        {n === pagina ? <span className="pagina-actual" aria-current="page">{n}</span>
          : <Link to={enlace(params, { pagina: n })} aria-label={`Página ${n}`}>{n}</Link>}
      </span>)}
      {pagina < totalPaginas && <Link to={enlace(params, { pagina: pagina + 1 })}>Siguiente ›</Link>}
    </nav>
  )
}

function FilaProducto({ item }) {
  return (
    <li>
      <Link className="fila-producto" to={`/productos/${item.id}`}>
        <span className="foto-producto"><FotoProducto producto={item} /></span>
        <span className="fila-datos">
          <span className="fila-nombre">{item.nombre}</span>
          <span className="texto-apagado">Vendedor {item.vendedorId}</span>
          <strong className="precio"><Precio centavos={item.precioCentavos} /></strong>
          {item.stock > 0 ? <>
            <Cuotas centavos={item.precioCentavos} />
            <span className="texto-apagado">{item.stock} disponibles</span>
          </> : <span className="etiqueta-agotado">Agotado</span>}
        </span>
      </Link>
    </li>
  )
}

export default function Catalogo() {
  const [params] = useSearchParams()
  const q = params.get('q')?.trim() || undefined
  const categoriaId = params.get('categoriaId') ?? undefined
  const pagina = Math.max(1, Number.parseInt(params.get('pagina'), 10) || 1)
  const listar = useCallback(signal => productos({ q, categoriaId, pagina, porPagina }, signal),
    [q, categoriaId, pagina])
  const consulta = useConsulta(listar)
  const rubros = useConsulta(categorias)
  const categoriaActual = rubros.datos?.find(c => String(c.id) === categoriaId)
  const titulo = q ?? (categoriaActual ? nombreCategoria(categoriaActual.nombre) : 'Catálogo')

  return (
    <div className="resultados">
      <aside className="filtros" aria-label="Filtros">
        <div>
          <h1 className="titulo-resultados">{titulo}</h1>
          {consulta.datos && <p className="texto-apagado">
            {consulta.datos.total.toLocaleString('es-AR')} {consulta.datos.total === 1 ? 'resultado' : 'resultados'}
          </p>}
        </div>
        {(q || categoriaId) && <Link className="enlace" to="/catalogo">Quitar filtros</Link>}
        <section>
          <h2>Categorías</h2>
          <Resultado consulta={rubros} recurso="las categorías">
            {lista => <ul className="lista-filtros">
              {lista.map(c => <li key={c.id}>
                <Link to={enlace(params, { categoriaId: String(c.id) === categoriaId ? undefined : c.id, pagina: undefined })}
                  aria-current={String(c.id) === categoriaId ? 'true' : undefined}>{nombreCategoria(c.nombre)}</Link>
              </li>)}
            </ul>}
          </Resultado>
        </section>
      </aside>

      <section className="listado" aria-label="Resultados">
        <Resultado consulta={consulta} recurso="los productos">
          {({ items, totalPaginas }) => <>
            {items.length ? <ul className="lista-productos">{items.map(item => <FilaProducto key={item.id} item={item} />)}</ul>
              : <div className="panel estado">
                <p>No encontramos publicaciones{q ? ` para “${q}”` : ''}.</p>
                <Link className="boton-secundario" to="/catalogo">Ver todo el catálogo</Link>
              </div>}
            <Paginacion params={params} pagina={pagina} totalPaginas={totalPaginas} />
          </>}
        </Resultado>
      </section>
    </div>
  )
}
