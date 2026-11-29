import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { categorias as listarCategorias } from '../services/categorias'

export default function Categorias({ inicio = false }) {
  const [categorias, setCategorias] = useState(null)
  const [error, setError] = useState(false)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    listarCategorias(controller.signal).then(setCategorias).catch(() => {
      if (!controller.signal.aborted) setError(true)
    })
    return () => controller.abort()
  }, [intento])

  function reintentar() {
    setError(false)
    setIntento(intento + 1)
  }

  return (
    <>
      <h1>{inicio ? 'Explorá por categoría' : 'Categorías'}</h1>
      {error ? (
        <div role="status">
          <p>No pudimos cargar las categorías.</p>
          <button onClick={reintentar}>Reintentar</button>
        </div>
      ) : categorias === null ? (
        <p role="status">Cargando categorías…</p>
      ) : categorias.length === 0 ? (
        <p>Todavía no hay categorías disponibles.</p>
      ) : (
        <ul className="categorias">
          {categorias.map(({ id, nombre }) => (
            <li key={id}><Link to={`/catalogo?categoriaId=${id}`}>{nombre}</Link></li>
          ))}
        </ul>
      )}
    </>
  )
}
