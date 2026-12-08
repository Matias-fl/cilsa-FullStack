// Se ejecuta antes de `npm start`. Si api/.env no existe, lo crea a partir de .env.example,
// y si no tiene JWT_SECRET le agrega uno aleatorio. Así nadie tiene que generarlo a mano:
// cada integrante queda con su propio secreto, que no se sube al repo (.env está en .gitignore).
import { randomBytes } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const rutaEnv = fileURLToPath(new URL('../.env', import.meta.url))
const rutaEjemplo = fileURLToPath(new URL('../.env.example', import.meta.url))

const existia = existsSync(rutaEnv)
let contenido = existia ? readFileSync(rutaEnv, 'utf8') : existsSync(rutaEjemplo) ? readFileSync(rutaEjemplo, 'utf8') : ''
const salto = contenido.includes('\r\n') ? '\r\n' : '\n'
const lineaSecreto = /^[ \t]*JWT_SECRET[ \t]*=[ \t]*(.*?)[ \t]*$/m
const actual = contenido.match(lineaSecreto)?.[1].replace(/^(['"])(.*)\1$/, '$2') ?? ''

if (!actual) {
  const secreto = `JWT_SECRET=${randomBytes(32).toString('hex')}`
  if (lineaSecreto.test(contenido)) {
    contenido = contenido.replace(lineaSecreto, secreto)
  } else {
    contenido += `${contenido && !contenido.endsWith('\n') ? salto : ''}${secreto}${salto}`
  }
  writeFileSync(rutaEnv, contenido)
  console.log(existia
    ? 'Se generó JWT_SECRET en api/.env.'
    : 'Se creó api/.env con un JWT_SECRET nuevo. Completá los datos de conexión a PostgreSQL.')
}
