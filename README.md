# Curso Cilsa-FullStack Developer

## Catálogo

En una base vacía ejecutá las migraciones de `backend/database/migrations` en orden y luego únicamente `backend/database/seeds/006_mercadolibre_model.sql`. Los seeds 001 a 005 pertenecen al catálogo de demostración anterior.

Configurá `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER` y `PGPASSWORD` en `api/.env`. Desde la raíz del proyecto, ejecutá estos comandos con Node.js 24.

```sh
npm ci --prefix backend
npm install --prefix api
npm start --prefix api
```

| Endpoint | Ejemplo |
| --- | --- |
| Listar productos | `GET http://localhost:3000/api/productos?q=teclado&categoriaId=1&pagina=1&porPagina=24` |
| Consultar un producto | `GET http://localhost:3000/api/productos/1` |
| Listar categorías | `GET http://localhost:3000/api/categorias` |

Usá el ID devuelto por `/api/categorias` para filtrar por una categoría. El listado está paginado: devuelve `{ items, pagina, porPagina, total, totalPaginas, filtrosDisponibles }`, con 24 productos por página por defecto y hasta 100 con `porPagina`. También acepta `precioMinCentavos`, `precioMaxCentavos`, `conStock=true` y `orden` (`relevancia`, `menor-precio` o `mayor-precio`); `filtrosDisponibles` trae las categorías con resultados, tres rangos de precio y la cantidad con stock. El contrato está en [api/openapi.yaml](api/openapi.yaml).

La carga usa los 65 usuarios, las 22 categorías y las 1.300 publicaciones de InitSystem. Incluye también la única referencia de products.ts que el sorteo original omitía. Los precios se guardan en centavos. Repetir el seed conserva las existencias y las credenciales de las cuentas ya importadas.

## Registro e inicio de sesión

Si la base ya existe, aplicá `backend/database/migrations/004_agregar_credenciales_usuarios.sql` después de las migraciones anteriores. Los vendedores de ejemplo conservan sus productos y quedan sin credenciales de acceso.

Agregá `JWT_SECRET` a `api/.env`. Generá un valor para esa variable con este comando.

```sh
node --input-type=module -e "import { randomBytes } from 'node:crypto'; console.log(randomBytes(32).toString('hex'))"
```

| Endpoint | Cuerpo JSON | Respuesta |
| --- | --- | --- |
| `POST /api/register` | `name`, `email`, `password` e `image` opcional | `201` |
| `POST /api/login` | `email` y `password` | `200` |

En ambos casos, el perfil viene en el cuerpo y el JWT en el encabezado `Authorization: Bearer <token>`. El token vence después de una hora.

## Carrito

Si la base ya existe, aplicá `backend/database/migrations/005_crear_carritos.sql`. En Postman, usá el mismo host para todas las peticiones para que se conserve la cookie `cilsa_carrito`, que identifica el carrito durante 30 días.

| Endpoint | Cuerpo JSON | Acción |
| --- | --- | --- |
| `GET /api/carrito` | | Obtiene el carrito o inicia uno vacío. |
| `POST /api/carrito/items` | `{"productoId":1,"cantidad":2}` | Agrega unidades al producto. |
| `PATCH /api/carrito/items/1` | `{"cantidad":1}` | Reemplaza la cantidad. |
| `DELETE /api/carrito/items/1` | | Quita el producto. |

Cada operación exitosa devuelve el carrito con los subtotales y el total en centavos. Si la cantidad supera el stock actual, la API devuelve `409 STOCK_INSUFICIENTE`.

## Compras

Si la base ya existe, aplicá `backend/database/migrations/006_vincular_compras_con_carritos.sql`.

| Endpoint | Acción |
| --- | --- |
| `POST /api/compras` | Confirma la compra ficticia con la cookie del carrito, sin cuerpo. Devuelve `201` con el detalle. |
| `GET /api/compras` | Lista las compras de la sesión actual, de la más reciente a la más antigua. |
| `GET /api/compras/1` | Devuelve el comprobante de una compra de la sesión actual. Si no existe o es de otra sesión, responde `404 COMPRA_NO_ENCONTRADA`. |

Cada renglón del detalle trae `productoId`, `nombre`, `imagenUrl`, `cantidad`, `precioUnitarioCentavos` y `subtotalCentavos`, así el frontend puede mostrar el resumen sin pedir cada producto.

La confirmación guarda los precios unitarios del momento, descuenta el stock y vacía el carrito en una sola transacción. Usá la misma cookie `cilsa_carrito` para consultar el historial después de comprar.
