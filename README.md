# Curso Cilsa-FullStack Developer

## Catálogo

En una base vacía ejecutá las migraciones de `backend/database/migrations` en orden y luego `backend/database/seeds/006_mercadolibre_model.sql`.

Configurá `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER` y `PGPASSWORD` en `api/.env`. Desde la raíz del proyecto, ejecutá estos comandos con Node.js 24.

```sh
npm ci --prefix backend
npm install --prefix api
npm ci --prefix web
npm run build --prefix web
npm start --prefix api
```

La API sirve la web compilada en `http://localhost:3000`, en el mismo origen que `/api`, por eso no usa CORS. Para desarrollar la web con recarga en caliente, ejecutá `npm run dev --prefix web` con la API encendida: Vite reenvía `/api` al puerto 3000.

| Endpoint | Ejemplo |
| --- | --- |
| Listar productos | `GET http://localhost:3000/api/productos?q=teclado&categoriaId=1&pagina=1&porPagina=24` |
| Consultar un producto | `GET http://localhost:3000/api/productos/1` |
| Listar categorías | `GET http://localhost:3000/api/categorias` |

Usá el ID devuelto por `/api/categorias` para filtrar por una categoría. El listado está paginado: devuelve `{ items, pagina, porPagina, total, totalPaginas, filtrosDisponibles }`, con 24 productos por página por defecto y hasta 100 con `porPagina`. También acepta `precioMinCentavos`, `precioMaxCentavos`, `conStock=true` y `orden` (`relevancia`, `menor-precio` o `mayor-precio`); `filtrosDisponibles` trae las categorías con resultados, tres rangos de precio y la cantidad con stock. El contrato está en [api/openapi.yaml](api/openapi.yaml).

El seed carga 65 usuarios, 22 categorías y 1.301 publicaciones. Los precios se guardan en centavos y todos son mayores que cero. Repetir el seed conserva las existencias y las credenciales de las cuentas ya importadas, y corrige las publicaciones que una carga anterior dejó a $0.

Si la base ya existe, repetí el seed 006 y después aplicá `backend/database/migrations/007_carritos_vencidos_y_precio_positivo.sql`. Esa migración impide precios en $0 y permite borrar carritos vencidos conservando sus compras.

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

**Fuera del alcance:** el inicio de sesión solo identifica a la persona en la web. La API no verifica el JWT en ninguna ruta y el carrito y las compras se asocian a la cookie `cilsa_carrito`, no al usuario. Por eso, una compra hecha con sesión iniciada no aparece al ingresar desde otro navegador.

## Carrito

Si la base ya existe, aplicá `backend/database/migrations/005_crear_carritos.sql`. En Postman, usá el mismo host para todas las peticiones para que se conserve la cookie `cilsa_carrito`, que identifica el carrito durante 30 días. Cada vez que se crea un carrito nuevo, la API borra los vencidos.

| Endpoint | Cuerpo JSON | Acción |
| --- | --- | --- |
| `GET /api/carrito` | | Obtiene el carrito o inicia uno vacío. |
| `DELETE /api/carrito` | | Quita todos los productos. |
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
