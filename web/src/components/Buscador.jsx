import { useEffect, useId, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { productos } from '../services/productos'
import { FotoProducto, Precio } from './Productos'

function IconoBuscar() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
  </svg>
}

export default function Buscador({ inicial = '' }) {
  const navegar = useNavigate()
  const idLista = useId()
  const [texto, setTexto] = useState(inicial)
  const [abierto, setAbierto] = useState(false)
  const [activo, setActivo] = useState(-1)
  const [resultado, setResultado] = useState({ consulta: '', items: [] })
  const consulta = texto.trim()

  useEffect(() => {
    if (consulta.length < 2) return
    const controller = new AbortController()
    const espera = setTimeout(() => {
      productos({ q: consulta, porPagina: 6 }, controller.signal)
        .then(({ items }) => setResultado({ consulta, items }))
        .catch(() => {})
    }, 250)
    return () => {
      clearTimeout(espera)
      controller.abort()
    }
  }, [consulta])

  const sugerencias = consulta.length >= 2 && resultado.consulta === consulta ? resultado.items : []
  const visible = abierto && sugerencias.length > 0

  function irAProducto(item) {
    setAbierto(false)
    navegar(`/productos/${item.id}`)
  }

  function buscar(evento) {
    evento.preventDefault()
    if (visible && activo >= 0) return irAProducto(sugerencias[activo])
    setAbierto(false)
    navegar(consulta ? `/catalogo?q=${encodeURIComponent(consulta)}` : '/catalogo')
  }

  function teclear(evento) {
    if (evento.key === 'ArrowDown' && sugerencias.length) {
      evento.preventDefault()
      setAbierto(true)
      setActivo(i => (i + 1) % sugerencias.length)
    } else if (evento.key === 'ArrowUp' && sugerencias.length) {
      evento.preventDefault()
      setActivo(i => (i <= 0 ? sugerencias.length - 1 : i - 1))
    } else if (evento.key === 'Escape' && visible) {
      evento.preventDefault()
      setAbierto(false)
      setActivo(-1)
    }
  }

  return (
    <form className="buscador" role="search" onSubmit={buscar}>
      <label className="visualmente-oculto" htmlFor="buscar">Buscar productos</label>
      <input id="buscar" type="search" name="q" value={texto} autoComplete="off"
        placeholder="Buscar productos, marcas y más…"
        role="combobox" aria-autocomplete="list" aria-expanded={visible} aria-controls={idLista}
        aria-activedescendant={visible && activo >= 0 ? `${idLista}-${activo}` : undefined}
        onChange={e => { setTexto(e.target.value); setAbierto(true); setActivo(-1) }}
        onFocus={() => setAbierto(true)}
        onBlur={() => setAbierto(false)}
        onKeyDown={teclear} />
      <button type="submit" aria-label="Buscar"><IconoBuscar /></button>
      <ul id={idLista} role="listbox" aria-label="Sugerencias" className="sugerencias" hidden={!visible}>
        {sugerencias.map((item, i) => (
          <li key={item.id} id={`${idLista}-${i}`} role="option" aria-selected={i === activo}
            onMouseDown={e => e.preventDefault()} onClick={() => irAProducto(item)}>
            <span className="sugerencia-foto foto-producto"><FotoProducto producto={item} /></span>
            <span className="sugerencia-nombre">{item.nombre}</span>
            <strong><Precio centavos={item.precioCentavos} /></strong>
          </li>
        ))}
        <li role="option" aria-selected={false} className="sugerencia-todo"
          onMouseDown={e => e.preventDefault()}
          onClick={() => { setAbierto(false); navegar(`/catalogo?q=${encodeURIComponent(consulta)}`) }}>
          Ver todos los resultados de “{consulta}”
        </li>
      </ul>
    </form>
  )
}
