import { useId, useState } from 'react'

export default function Campo({ etiqueta, error, ayuda, type = 'text', ...props }) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const esClave = type === 'password'
  const descripciones = [ayuda && `${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(' ') || undefined

  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      <div className="campo-control">
        <input id={id} type={esClave && visible ? 'text' : type} aria-invalid={error ? true : undefined}
          aria-describedby={descripciones} {...props} />
        {esClave && <button type="button" className="campo-ver" aria-pressed={visible}
          aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'} onClick={() => setVisible(v => !v)}>
          {visible ? 'Ocultar' : 'Mostrar'}
        </button>}
      </div>
      {ayuda && <small id={`${id}-ayuda`} className="texto-apagado">{ayuda}</small>}
      {error && <small id={`${id}-error`} className="campo-error">{error}</small>}
    </div>
  )
}
