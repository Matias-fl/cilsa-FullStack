import express, { Router } from 'express'
import { rateLimit } from 'express-rate-limit'

export default function authRouter(authController) {
  const router = Router()
  const leerJson = express.json({ limit: '32kb' })
  // Frena a quien prueba contraseñas: 5 intentos fallidos por minuto y por IP. Los ingresos correctos no cuentan.
  // shortcut: el contador vive en memoria del proceso; con varias instancias de la API haría falta un store compartido.
  const limitarIntentos = rateLimit({
    windowMs: 60_000,
    limit: 5,
    skipSuccessfulRequests: true,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, res) => res.status(429).json({
      codigo: 'DEMASIADOS_INTENTOS',
      mensaje: 'Hiciste demasiados intentos de ingreso. Esperá un minuto y probá de nuevo.',
    }),
  })

  router.post('/register', leerJson, authController.registrar.bind(authController))
  router.post('/login', limitarIntentos, leerJson, authController.iniciarSesion.bind(authController))

  return router
}
