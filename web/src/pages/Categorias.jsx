import { Link } from 'react-router-dom'
import { categorias } from '../services/categorias'
import { useConsulta } from '../hooks/useConsulta'
import { nombreCategoria } from '../utils/catalogo'
import Resultado from '../components/Resultado'

export default function Categorias({ inicio = false }) {
  const consulta = useConsulta(categorias)
  const Titulo = inicio ? 'h2' : 'h1'
  return (
    <section>
      <div className="titulo-seccion">
        <Titulo>{inicio ? 'Explorá por categoría' : 'Categorías'}</Titulo>
        {inicio && <Link to="/categorias">Ver todas</Link>}
      </div>
      <Resultado consulta={consulta} recurso="las categorías">
        {items => items.length ? (
          <ul className="categorias">
            {(inicio ? items.slice(0, 6) : items).map(({ id, nombre }) => (
              <li key={id}><Link to={`/catalogo?categoriaId=${id}`}>{nombreCategoria(nombre)}<span aria-hidden="true">↗</span></Link></li>
            ))}
          </ul>
        ) : <p>Todavía no hay categorías disponibles.</p>}
      </Resultado>
    </section>
  )
}
