import { useEffect, useState } from 'react'

export function useConsulta(consultar) {
  const [intento, setIntento] = useState(0)
  const [resultado, setResultado] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    function actualizar(datos, error) {
      if (!controller.signal.aborted) setResultado({ consultar, intento, datos, error })
    }
    consultar(controller.signal).then(datos => actualizar(datos, false)).catch(error => actualizar(null, error ?? true))
    return () => controller.abort()
  }, [consultar, intento])

  const actual = resultado?.consultar === consultar && resultado.intento === intento
  return {
    datos: actual ? resultado.datos : null,
    error: actual && resultado.error,
    reintentar: () => setIntento(valor => valor + 1),
  }
}
