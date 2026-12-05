export default function Cantidad({ valor, maximo, nombre, ocupado, onCambiar }) {
  return (
    <div className="cantidad" role="group" aria-label={`Cantidad de ${nombre}`}>
      <button type="button" aria-label="Restar una unidad" disabled={ocupado || valor <= 1}
        onClick={() => onCambiar(valor - 1)}>−</button>
      <output aria-live="polite">{valor}</output>
      <button type="button" aria-label="Sumar una unidad" disabled={ocupado || valor >= maximo}
        onClick={() => onCambiar(valor + 1)}>+</button>
    </div>
  )
}
