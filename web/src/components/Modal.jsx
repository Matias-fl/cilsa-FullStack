import { useEffect, useId, useRef } from 'react'

/** Ventana de diálogo modal basada en <dialog>: atrapa el foco y se cierra con Escape o clic afuera. */
export default function Modal({ abierto, titulo, children, acciones, onCerrar }) {
  const dialogo = useRef(null)
  const idTitulo = useId()

  useEffect(() => {
    const elemento = dialogo.current
    if (abierto && !elemento.open) elemento.showModal()
    if (!abierto && elemento.open) elemento.close()
  }, [abierto])

  return (
    <dialog ref={dialogo} className="modal" aria-labelledby={idTitulo}
      onCancel={evento => { evento.preventDefault(); onCerrar() }}
      onClick={evento => { if (evento.target === dialogo.current) onCerrar() }}>
      <div className="modal-contenido">
        <h2 id={idTitulo}>{titulo}</h2>
        {children}
        <div className="modal-acciones">{acciones}</div>
      </div>
    </dialog>
  )
}
