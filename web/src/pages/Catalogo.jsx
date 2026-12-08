import { useCallback, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Cuotas, FotoProducto, Precio } from '../components/Productos'
import { EsqueletoFilas } from '../components/Cargando'
import Resultado from '../components/Resultado'
import { useConsulta } from '../hooks/useConsulta'
import { productos } from '../services/productos'
import { nombreCategoria } from '../utils/catalogo'
import { formatearPrecio } from '../utils/formato'
import { useTitulo } from '../hooks/useTitulo'

const porPagina = 24
const ordenes = [
  { valor: 'relevancia', texto: 'Más relevantes' },
  { valor: 'menor-precio', texto: 'Menor precio' },
  { valor: 'mayor-precio', texto: 'Mayor precio' },
]

function aCentavos(pesos) {
  const numero = Number(pesos)
  return pesos !== null && pesos !== '' && Number.isFinite(numero) && numero >= 0 ? Math.round(numero * 100) : undefined
}

function enlace(params, cambios) {
  const destino = new URLSearchParams(params)
  for (const [clave, valor] of Object.entries(cambios)) {
    if (valor === undefined) destino.delete(clave)
    else destino.set(clave, valor)
  }
  if (!('pagina' in cambios)) destino.delete('pagina')
  const texto = destino.toString()
  return texto ? `/catalogo?${texto}` : '/catalogo'
}

function textoRango({ desdeCentavos, hastaCentavos }) {
  if (desdeCentavos === undefined) return `Hasta ${formatearPrecio(hastaCentavos)}`
  if (hastaCentavos === undefined) return `Más de ${formatearPrecio(desdeCentavos)}`
  return `${formatearPrecio(desdeCentavos)} a ${formatearPrecio(hastaCentavos)}`
}

function textoPrecioAplicado(minCentavos, maxCentavos) {
  const desde = minCentavos === undefined ? undefined
    : minCentavos % 100 === 1 ? `Más de ${formatearPrecio(minCentavos - 1)}` : `Desde ${formatearPrecio(minCentavos)}`
  if (maxCentavos === undefined) return desde
  if (desde === undefined) return `Hasta ${formatearPrecio(maxCentavos)}`
  return `${desde} hasta ${formatearPrecio(maxCentavos)}`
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
          <span className="texto-apagado">{item.vendedorNombre}</span>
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

function FormularioPrecio({ params }) {
  const navegar = useNavigate()
  const [error, setError] = useState(null)

  function aplicar(evento) {
    evento.preventDefault()
    const datos = new FormData(evento.currentTarget)
    const minimo = aCentavos(datos.get('minimo'))
    const maximo = aCentavos(datos.get('maximo'))
    if (minimo === undefined && maximo === undefined) return setError('Ingresá un mínimo o un máximo.')
    if (minimo !== undefined && maximo !== undefined && minimo > maximo) return setError('El mínimo no puede superar al máximo.')
    setError(null)
    navegar(enlace(params, {
      precioMin: minimo === undefined ? undefined : minimo / 100,
      precioMax: maximo === undefined ? undefined : maximo / 100,
    }))
  }

  return (
    <form className="filtro-precio" onSubmit={aplicar} noValidate>
      <label><span className="visualmente-oculto">Precio mínimo</span>
        <input name="minimo" type="number" min="0" step="1" inputMode="numeric" placeholder="Mín." />
      </label>
      <span aria-hidden="true">–</span>
      <label><span className="visualmente-oculto">Precio máximo</span>
        <input name="maximo" type="number" min="0" step="1" inputMode="numeric" placeholder="Máx." />
      </label>
      <button type="submit" aria-label="Aplicar rango de precio">›</button>
      {error && <p className="aviso aviso-error" role="alert">{error}</p>}
    </form>
  )
}

function Filtros({ params, datos, filtros }) {
  const { categorias, precios, conStock } = datos.filtrosDisponibles
  const categoriaActual = categorias.find(c => String(c.id) === filtros.categoriaId)
  const hayPrecio = filtros.precioMinCentavos !== undefined || filtros.precioMaxCentavos !== undefined
  const aplicados = [
    filtros.categoriaId && {
      clave: 'categoria', texto: categoriaActual ? nombreCategoria(categoriaActual.nombre) : 'Categoría',
      quitar: enlace(params, { categoriaId: undefined }),
    },
    hayPrecio && {
      clave: 'precio', texto: textoPrecioAplicado(filtros.precioMinCentavos, filtros.precioMaxCentavos),
      quitar: enlace(params, { precioMin: undefined, precioMax: undefined }),
    },
    filtros.conStock && { clave: 'stock', texto: 'Solo con stock', quitar: enlace(params, { conStock: undefined }) },
  ].filter(Boolean)

  return (
    <>
      {aplicados.length > 0 && <section aria-labelledby="tit-aplicados">
        <h2 id="tit-aplicados">Filtros aplicados</h2>
        <ul className="filtros-aplicados">
          {aplicados.map(f => <li key={f.clave}>
            <Link to={f.quitar} aria-label={`Quitar filtro: ${f.texto}`}>{f.texto}<span aria-hidden="true">✕</span></Link>
          </li>)}
        </ul>
        {aplicados.length > 1 && <Link className="enlace" to={enlace(params, {
          categoriaId: undefined, precioMin: undefined, precioMax: undefined, conStock: undefined,
        })}>Quitar todos</Link>}
      </section>}

      {!filtros.categoriaId && categorias.length > 0 && <section aria-labelledby="tit-cat">
        <h2 id="tit-cat">Categorías</h2>
        <ul className="lista-filtros">
          {categorias.map(c => <li key={c.id}>
            <Link to={enlace(params, { categoriaId: c.id })}>
              {nombreCategoria(c.nombre)} <span className="cantidad-filtro">({c.cantidad})</span>
            </Link>
          </li>)}
        </ul>
      </section>}

      {datos.total > 0 && <section aria-labelledby="tit-precio">
        <h2 id="tit-precio">Precio</h2>
        {!hayPrecio && <ul className="lista-filtros">
          {precios.map(r => <li key={`${r.desdeCentavos}-${r.hastaCentavos}`}>
            <Link to={enlace(params, {
              precioMin: r.desdeCentavos === undefined ? undefined : (r.desdeCentavos + 1) / 100,
              precioMax: r.hastaCentavos === undefined ? undefined : r.hastaCentavos / 100,
            })}>{textoRango(r)} <span className="cantidad-filtro">({r.cantidad})</span></Link>
          </li>)}
        </ul>}
        <FormularioPrecio key={params.toString()} params={params} />
      </section>}

      {!filtros.conStock && conStock > 0 && conStock < datos.total && <section aria-labelledby="tit-stock">
        <h2 id="tit-stock">Disponibilidad</h2>
        <ul className="lista-filtros">
          <li><Link to={enlace(params, { conStock: 'true' })}>Solo con stock <span className="cantidad-filtro">({conStock})</span></Link></li>
        </ul>
      </section>}
    </>
  )
}

export default function Catalogo() {
  useTitulo('Catálogo')
  const [params] = useSearchParams()
  const navegar = useNavigate()
  const q = params.get('q')?.trim() || undefined
  const categoriaId = params.get('categoriaId') ?? undefined
  const precioMinCentavos = aCentavos(params.get('precioMin'))
  const precioMaxCentavos = aCentavos(params.get('precioMax'))
  const conStock = params.get('conStock') === 'true'
  const ordenElegido = params.get('orden')
  const orden = ordenes.some(o => o.valor === ordenElegido) ? ordenElegido : 'relevancia'
  const pagina = Math.max(1, Number.parseInt(params.get('pagina'), 10) || 1)
  const filtros = { q, categoriaId, precioMinCentavos, precioMaxCentavos, conStock }

  const listar = useCallback(signal => productos({
    q, categoriaId, precioMinCentavos, precioMaxCentavos, conStock: conStock || undefined,
    orden: orden === 'relevancia' ? undefined : orden, pagina, porPagina,
  }, signal), [q, categoriaId, precioMinCentavos, precioMaxCentavos, conStock, orden, pagina])
  const consulta = useConsulta(listar)
  const datos = consulta.datos
  const categoriaActual = datos?.filtrosDisponibles.categorias.find(c => String(c.id) === categoriaId)
  const titulo = q ?? (categoriaActual ? nombreCategoria(categoriaActual.nombre) : 'Catálogo')

  return (
    <div className="resultados">
      <aside className="filtros" aria-label="Filtros">
        <div>
          <h1 className="titulo-resultados">{titulo}</h1>
          {datos && <p className="texto-apagado">
            {datos.total.toLocaleString('es-AR')} {datos.total === 1 ? 'resultado' : 'resultados'}
          </p>}
        </div>
        {datos && <Filtros params={params} datos={datos} filtros={filtros} />}
      </aside>

      <section className="listado" aria-label="Resultados">
        <div className="barra-orden">
          <label>Ordenar por
            <select value={orden} onChange={e => navegar(enlace(params, {
              orden: e.target.value === 'relevancia' ? undefined : e.target.value,
            }))}>
              {ordenes.map(o => <option key={o.valor} value={o.valor}>{o.texto}</option>)}
            </select>
          </label>
        </div>
        <Resultado consulta={consulta} recurso="los productos" esqueleto={<EsqueletoFilas />}>
          {({ items, totalPaginas }) => <>
            {items.length ? <ul className="lista-productos">{items.map(item => <FilaProducto key={item.id} item={item} />)}</ul>
              : <div className="panel estado">
                <p>No encontramos publicaciones{q ? ` para “${q}”` : ''} con estos filtros.</p>
                <Link className="boton-secundario" to={q ? `/catalogo?q=${encodeURIComponent(q)}` : '/catalogo'}>Quitar los filtros</Link>
              </div>}
            <Paginacion params={params} pagina={pagina} totalPaginas={totalPaginas} />
          </>}
        </Resultado>
      </section>
    </div>
  )
}
