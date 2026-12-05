const nombres = { "men's clothing": 'Ropa de hombre', "women's clothing": 'Ropa de mujer', electronics: 'Electrónica', jewelery: 'Joyería' }
const precio = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'USD', currencyDisplay: 'code' })
const buscar = document.querySelector('#buscar')
const categorias = document.querySelector('#categorias')
const estado = document.querySelector('#estado')
let items = []
let filtro = ''
let origen = 'Muestra local'

function elemento(tipo, texto) {
  const nodo = document.createElement(tipo)
  nodo.textContent = texto
  return nodo
}

function foto(item, inmediata = false) {
  const img = document.createElement('img')
  img.alt = inmediata ? item.title : ''
  img.loading = inmediata ? 'eager' : 'lazy'
  img.src = item.image
  img.addEventListener('error', () => {
    const nombre = item.image.split('/').pop()
    if (img.src.startsWith('https://fakestoreapi.com/img/')) {
      img.src = 'https://m.media-amazon.com/images/I/' + nombre
      return
    }
    const aviso = elemento('span', 'Foto no disponible')
    aviso.className = 'sin-foto'
    img.replaceWith(aviso)
  })
  return img
}

function mostrar() {
  const texto = buscar.value.trim().toLowerCase()
  const resultado = items.filter(p => (!filtro || p.category === filtro) && p.title.toLowerCase().includes(texto))
  estado.textContent = origen + ' · ' + resultado.length + (resultado.length === 1 ? ' producto' : ' productos')
  const tarjetas = resultado.map(p => {
    const tarjeta = document.createElement('li')
    tarjeta.append(foto(p), elemento('small', nombres[p.category] ?? p.category), elemento('h3', p.title), elemento('strong', precio.format(p.price)))
    if (p.rating) tarjeta.append(elemento('small', '★ ' + p.rating.rate + ' · ' + p.rating.count + ' valoraciones'))
    return tarjeta
  })
  document.querySelector('#productos').replaceChildren(...tarjetas)
  for (const boton of categorias.children) boton.setAttribute('aria-pressed', String(boton.value === filtro))
}

function cargar(datos) {
  items = datos
  const grupos = ['', ...new Set(items.map(p => p.category))]
  if (!grupos.includes(filtro)) filtro = ''
  categorias.replaceChildren(...grupos.map(grupo => {
    const boton = elemento('button', nombres[grupo] ?? (grupo || 'Todas'))
    boton.value = grupo
    boton.onclick = () => { filtro = grupo; mostrar() }
    return boton
  }))
  const principal = items.find(p => p.id === 1) ?? items[0]
  document.querySelector('#destacado').replaceChildren(...(principal ? [foto(principal, true)] : []))
  mostrar()
}

async function iniciar() {
  const muestra = await fetch('./muestra.json').then(r => r.json())
  cargar(muestra)
  try {
    const respuesta = await fetch('https://fakestoreapi.com/products', { signal: AbortSignal.timeout(6000) })
    if (!respuesta.ok) return
    const datos = await respuesta.json()
    if (!Array.isArray(datos) || !datos.every(p => typeof p.title === 'string' && typeof p.image === 'string' && Number.isFinite(p.price))) return
    origen = 'Fake Store API en vivo'
    cargar(datos)
  } catch {
    // La muestra permite comparar la portada aunque el proveedor no responda.
  }
}
buscar.addEventListener('input', mostrar)
iniciar().catch(() => { estado.textContent = 'No se pudo cargar el catálogo de prueba.' })
