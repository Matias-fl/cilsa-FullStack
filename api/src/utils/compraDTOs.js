function mapearDetalleADTO({ productoId, nombre, imagenUrl, cantidad, precioUnitarioCentavos, subtotalCentavos }) {
  return {
    productoId,
    nombre,
    imagenUrl,
    cantidad,
    precioUnitarioCentavos,
    subtotalCentavos: JSON.rawJSON(subtotalCentavos.toString()),
  }
}

export function mapearCompraADTO({ id, fecha, totalCentavos, detalles }) {
  return {
    id,
    fecha,
    totalCentavos: JSON.rawJSON(totalCentavos.toString()),
    detalles: detalles.map(mapearDetalleADTO),
  }
}
