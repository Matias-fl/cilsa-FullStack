import { readdir, readFile } from 'node:fs/promises'
import { crearPool } from '../../backend/dist/index.js'

const carpeta = new URL('../../backend/database/', import.meta.url)
// Errores de "ya existe": cada migración es atómica, así que si choca fue aplicada entera a mano.
const yaAplicada = new Set(['42P07', '42701', '42710'])
const precioEnCero = '23514'

const pool = crearPool()
const cliente = await pool.connect()
let seedsCargados = false

async function archivos(subcarpeta) {
  const nombres = (await readdir(new URL(subcarpeta, carpeta))).filter(nombre => nombre.endsWith('.sql')).sort()
  return nombres.map(nombre => ({
    nombre,
    correr: async () => cliente.query(await readFile(new URL(subcarpeta + nombre, carpeta), 'utf8')),
  }))
}

async function cargarSeeds() {
  for (const seed of await archivos('seeds/')) {
    await seed.correr()
    console.log(`Cargado ${seed.nombre}`)
  }
  seedsCargados = true
}

async function aplicar(migracion) {
  try {
    await migracion.correr()
    console.log(`Aplicada ${migracion.nombre}`)
  } catch (error) {
    await cliente.query('ROLLBACK')
    if (yaAplicada.has(error.code)) return console.log(`${migracion.nombre} ya estaba aplicada`)
    if (error.code !== precioEnCero || seedsCargados) throw error
    // Base cargada con un seed viejo: el seed actual corrige los precios en $0 y se reintenta.
    await cargarSeeds()
    await aplicar(migracion)
  }
}

try {
  await cliente.query('CREATE TABLE IF NOT EXISTS public.migraciones (nombre text PRIMARY KEY, aplicada_en timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP)')
  const { rows } = await cliente.query('SELECT nombre FROM public.migraciones')
  const aplicadas = new Set(rows.map(fila => fila.nombre))

  for (const migracion of await archivos('migrations/')) {
    if (aplicadas.has(migracion.nombre)) continue
    await aplicar(migracion)
    await cliente.query('INSERT INTO public.migraciones (nombre) VALUES ($1)', [migracion.nombre])
  }
  if (!seedsCargados) await cargarSeeds()
} finally {
  cliente.release()
  await pool.end()
}
