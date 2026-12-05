/** Esqueletos que ocupan el lugar del contenido mientras se carga. */

const linea = ancho => <span className="esqueleto esqueleto-linea" style={{ width: ancho }} />

export function EsqueletoTarjetas({ cantidad = 6 }) {
  return (
    <ul className="grilla-productos" aria-hidden="true">
      {Array.from({ length: cantidad }, (_, i) => <li key={i}>
        <div className="tarjeta-producto">
          <span className="foto-producto esqueleto-foto"><span className="esqueleto" /></span>
          <span className="datos-producto">{linea('90%')}{linea('60%')}{linea('45%')}</span>
        </div>
      </li>)}
    </ul>
  )
}

export function EsqueletoFilas({ cantidad = 4 }) {
  return (
    <ul className="lista-productos" aria-hidden="true">
      {Array.from({ length: cantidad }, (_, i) => <li key={i}>
        <div className="fila-producto">
          <span className="foto-producto esqueleto" />
          <span className="fila-datos">{linea('70%')}{linea('30%')}{linea('25%')}{linea('40%')}</span>
        </div>
      </li>)}
    </ul>
  )
}

export function EsqueletoCategorias({ cantidad = 10 }) {
  return (
    <ul className="atajos-categorias" aria-hidden="true">
      {Array.from({ length: cantidad }, (_, i) => <li key={i} className="esqueleto-categoria">
        <span className="circulo-categoria esqueleto" />{linea('70%')}
      </li>)}
    </ul>
  )
}

export function EsqueletoLista({ cantidad = 3 }) {
  return (
    <ul className="esqueleto-lista" aria-hidden="true">
      {Array.from({ length: cantidad }, (_, i) => <li key={i}>
        <span className="miniatura esqueleto" />
        <span className="esqueleto-textos">{linea('55%')}{linea('35%')}</span>
        {linea('5rem')}
      </li>)}
    </ul>
  )
}

export function EsqueletoFicha() {
  return (
    <div className="panel ficha-producto" aria-hidden="true">
      <span className="ficha-foto esqueleto" />
      <span className="ficha-info">{linea('40%')}{linea('85%')}{linea('35%')}{linea('50%')}</span>
      <span className="caja-compra esqueleto-caja">{linea('60%')}{linea('100%')}{linea('100%')}</span>
    </div>
  )
}

/** Contenedor accesible: anuncia la carga a lectores de pantalla y muestra el esqueleto. */
export function Cargando({ recurso, children }) {
  return (
    <div className="cargando" role="status" aria-busy="true">
      <span className="visualmente-oculto">Cargando {recurso}…</span>
      {children ?? <p className="estado" aria-hidden="true">Cargando {recurso}…</p>}
    </div>
  )
}
