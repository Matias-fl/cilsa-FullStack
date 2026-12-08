import { Link } from 'react-router-dom'
import { EsqueletoLista } from '../components/Cargando'
import { Precio } from '../components/Productos'
import Resultado from '../components/Resultado'
import { useConsulta } from '../hooks/useConsulta'
import { compras } from '../services/compras'
import { formatearFecha } from '../utils/formato'
import { useTitulo } from '../hooks/useTitulo'

export default function Compras() {
  useTitulo('Mis compras')
  const consulta = useConsulta(compras)
  return (
    <section className="panel historial" aria-labelledby="tit-compras">
      <h1 id="tit-compras">Mis compras</h1>
      <Resultado consulta={consulta} recurso="tus compras" esqueleto={<EsqueletoLista cantidad={4} />}>
        {lista => lista.length ? (
          <ul className="lista-compras">
            {lista.map(c => {
              const unidades = c.detalles.reduce((total, d) => total + d.cantidad, 0)
              return <li key={c.id}>
                <Link to={`/compras/${c.id}`}>
                  <span>
                    <strong>Compra N.º {c.id}</strong>
                    <span className="texto-apagado bloque">{formatearFecha(c.fecha)}</span>
                    <span className="texto-apagado bloque">
                      {c.detalles.map(d => d.nombre).join(', ')} · {unidades} {unidades === 1 ? 'unidad' : 'unidades'}
                    </span>
                  </span>
                  <strong className="precio"><Precio centavos={c.totalCentavos} /></strong>
                </Link>
              </li>
            })}
          </ul>
        ) : <div className="estado">
          <p>Todavía no hiciste compras.</p>
          <Link className="boton-primario" to="/catalogo">Ir al catálogo</Link>
        </div>}
      </Resultado>
    </section>
  )
}
