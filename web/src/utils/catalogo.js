const nombres = {
  beauty: 'Belleza', fragrances: 'Perfumes', furniture: 'Muebles', groceries: 'Almacén',
  'home-decoration': 'Decoración', 'kitchen-accessories': 'Cocina', laptops: 'Notebooks',
  shirts: 'Camisas', shoes: 'Calzado', watches: 'Relojes', 'mobile-accessories': 'Accesorios para celulares',
  motorcycle: 'Motos', 'skin-care': 'Cuidado de la piel', smartphones: 'Celulares',
  'sports-accessories': 'Deportes', sunglasses: 'Anteojos de sol', tablets: 'Tablets',
  tops: 'Remeras', vehicle: 'Vehículos', bags: 'Bolsos', dresses: 'Vestidos', jewellery: 'Joyería',
}

export function nombreCategoria(nombre) {
  return nombres[nombre] ?? nombre
}

export function ofertasPorArticulo(items) {
  const grupos = new Map()
  for (const item of items) {
    const clave = JSON.stringify([item.nombre, item.imagenUrl])
    if (!grupos.has(clave)) grupos.set(clave, [])
    grupos.get(clave).push(item)
  }
  return [...grupos.values()].map(ofertas => ofertas.sort((a, b) =>
    Number(b.stock > 0) - Number(a.stock > 0) || a.precioCentavos - b.precioCentavos || a.id - b.id
  ))
}

export function articulosPorCategoria(publicaciones) {
  const grupos = new Map()
  const vistos = new Set()
  for (const item of publicaciones) {
    if (!item.stock || vistos.has(item.nombre)) continue
    vistos.add(item.nombre)
    if (!grupos.has(item.categoriaId)) grupos.set(item.categoriaId, [])
    grupos.get(item.categoriaId).push(item)
  }
  return grupos
}
