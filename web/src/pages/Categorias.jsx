import { Link } from 'react-router-dom'
import { EsqueletoLista } from '../components/Cargando'
import Resultado from '../components/Resultado'
import { useConsulta } from '../hooks/useConsulta'
import { categorias } from '../services/categorias'
import { nombreCategoria } from '../utils/catalogo'
import { useTitulo } from '../hooks/useTitulo'

export default function Categorias() {
  useTitulo('Categorías')
  const consulta = useConsulta(categorias)
  return (
    <section className="panel">
      <div className="titulo-seccion"><h1>Categorías</h1></div>
      <Resultado consulta={consulta} recurso="las categorías" esqueleto={<EsqueletoLista cantidad={6} />}>
        {items => items.length ? (
          <ul className="lista-categorias">
            {items.map(({ id, nombre }) => (
              <li key={id}><Link to={`/catalogo?categoriaId=${id}`}>{nombreCategoria(nombre)}<span aria-hidden="true">›</span></Link></li>
            ))}
          </ul>
        ) : <p className="estado">Todavía no hay categorías.</p>}
      </Resultado>
    </section>
  )
}
