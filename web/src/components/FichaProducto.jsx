import { useState } from 'react'
import { FotoProducto, Precio } from './Productos'
import './FichaProducto.css'

function Galeria({ item, imagenes }) {
  const [actual, seleccionar] = useState(0)
  return <section className="galeria-ficha" aria-label="Fotos del producto">
    <div className="foto-producto"><FotoProducto producto={{ imagenUrl: imagenes[actual] }} prioritaria /></div>
    {imagenes.length > 1 && <div className="miniaturas">{imagenes.map((url, i) =>
      <button key={url} type="button" aria-label={`Ver foto ${i + 1} de ${item.nombre}`}
        aria-pressed={i === actual} onClick={() => seleccionar(i)}><img src={url} alt="" /></button>
    )}</div>}
  </section>
}

function Cuotas({ precio }) {
  const [cantidad, elegir] = useState(3)
  const base = Math.floor(precio / cantidad)
  const resto = precio % cantidad
  return <div className="cuotas-ficha">
    <label>Simular cuotas <select value={cantidad} onChange={e => elegir(Number(e.target.value))}>
      {[3, 6, 12].map(n => <option key={n} value={n}>{n} cuotas</option>)}
    </select></label>
    <p>{resto ? <>{resto} de <Precio centavos={base + 1} /> y {cantidad - resto} de <Precio centavos={base} /></>
      : <>{cantidad} de <Precio centavos={base} /></>}</p>
    <small>Estimación sobre el precio publicado, sin recargos ni envío.</small>
  </div>
}

export default function FichaProducto({ item, children }) {
  const ficha = item.ficha
  const imagenes = ficha?.images?.length ? ficha.images : [item.imagenUrl]
  const medidas = ficha?.dimensions
  const atributos = [
    ['Marca', ficha?.brand], ['SKU', ficha?.sku], ['Código de publicación', item.codigo],
    ['Ancho × alto × profundidad', medidas && `${medidas.width} × ${medidas.height} × ${medidas.depth}`],
    ['Etiquetas', ficha?.tags?.join(', ')],
  ]
  return <article className="ficha">
    <div className="ficha-cabecera">
      <Galeria item={item} imagenes={imagenes} />
      <div className="ficha-resumen">
        <h1>{item.nombre}</h1>
        {ficha && <a href="#opiniones">★ {ficha.rating} / 5 · {ficha.reviews.length} opiniones</a>}
        <p className="importe"><Precio centavos={item.precioCentavos} /></p>
        <Cuotas precio={item.precioCentavos} />
        <p>{item.stock ? `Stock disponible: ${item.stock} unidades` : 'Agotado'}</p>
        <h2>Envío</h2><p>{ficha?.shippingInformation ?? 'Plazo a confirmar con el vendedor.'}</p>
        <small>Costo de envío a confirmar.</small>
        {children}
      </div>
    </div>
    <section><h2>Características y especificaciones</h2><dl>{atributos.filter(([,v]) => v).map(([k,v]) =>
      <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></section>
    <section><h2>Descripción</h2><p>{ficha?.description ?? item.descripcion}</p>
      {ficha && <><h3>Garantía y devoluciones</h3><p>{ficha.warrantyInformation} · {ficha.returnPolicy}</p></>}
    </section>
    <section id="opiniones"><h2>Opiniones del producto</h2>
      {ficha?.reviews.length ? <ul>{ficha.reviews.map((r, i) => <li key={i}><strong>{r.reviewerName}</strong>
        <span>★ {r.rating} / 5 · {new Date(r.date).toLocaleDateString('es-AR', { timeZone: 'UTC' })}</span>
        <p>{r.comment}</p></li>)}</ul> : <p>Todavía no hay opiniones.</p>}
    </section>
  </article>
}
