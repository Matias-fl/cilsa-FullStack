export function mapearProductoADTO(producto) {
  return {
    id: producto.id,
    codigo: producto.codigo,
    vendedorId: producto.vendedorId,
    vendedorNombre: producto.vendedorNombre,
    nombre: producto.nombre,
    descripcion: producto.descripcion,
    categoriaId: producto.categoriaId,
    imagenUrl: producto.imagenUrl,
    precioCentavos: producto.precioCentavos,
    stock: producto.stock,
  }
}

export function mapearCategoriaADTO(categoria) {
  return {
    id: categoria.id,
    nombre: categoria.nombre,
  }
}

export function mapearFiltrosDisponiblesADTO({ categorias, precios, conStock }) {
  return {
    categorias: categorias.map(({ id, nombre, cantidad }) => ({ id, nombre, cantidad })),
    precios: precios.map(({ desdeCentavos, hastaCentavos, cantidad }) => ({ desdeCentavos, hastaCentavos, cantidad })),
    conStock,
  }
}
