# Curso Cilsa-FullStack Developer

## Catálogo

Copiá `api/.env.example` como `api/.env` y completá los datos de PostgreSQL. `JWT_SECRET` se genera solo, y si no creás el `.env`, `npm start` lo crea a partir del ejemplo. Desde la raíz del proyecto, ejecutá estos comandos con Node.js 24 o posterior.

```sh
npm ci --prefix backend
npm install --prefix api
npm run db:migrate --prefix api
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

El seed carga 65 vendedores, una cuenta de prueba, 22 categorías y 1.301 publicaciones. Los precios se guardan en centavos y todos son mayores que cero. Repetir el seed conserva las existencias y las credenciales de las cuentas ya importadas, y corrige las publicaciones que una carga anterior dejó a $0.

`npm run db:migrate` aplica en orden las migraciones de `backend/database/migrations` que falten, las anota en la tabla `migraciones` y después carga los seeds. Se puede repetir sin riesgo. En una base armada a mano, reconoce las migraciones que ya estaban aplicadas y, si quedan publicaciones a $0, carga el seed antes de la migración `007`, que impide esos precios.

## Registro e inicio de sesión

Para probar sin registrarse, ingresá con la cuenta de prueba que carga el seed: **`demo@cilsa.com` / `demo1234`**. Las contraseñas de los vendedores de ejemplo no se publican.

`JWT_SECRET` se genera solo: antes de arrancar, `npm start` ejecuta `api/scripts/prepararEnv.js`, que agrega un valor aleatorio a `api/.env` si falta o está vacío. Cada integrante queda con su propio secreto, que no se sube al repositorio. Si ya tenés uno definido, no se modifica.

| Endpoint | Cuerpo JSON | Respuesta |
| --- | --- | --- |
| `POST /api/register` | `name`, `email`, `password` e `image` opcional | `201` |
| `POST /api/login` | `email` y `password` | `200` |

En ambos casos, el perfil viene en el cuerpo y el JWT en el encabezado `Authorization: Bearer <token>`. El token vence después de una hora. Después de 5 intentos de ingreso fallidos en un minuto desde la misma IP, `/api/login` responde `429 DEMASIADOS_INTENTOS` hasta que pase el minuto.
El token se firma y se verifica con la librería `jsonwebtoken` (HS256, emisor `cilsa-api`). Las rutas de `/api/carrito` y `/api/compras` exigen ese encabezado: sin token, con uno vencido o con una firma inválida responden `401 NO_AUTENTICADO`, y la web cierra la sesión y pide ingresar de nuevo. El catálogo, el registro y el ingreso son públicos.

En la web, el carrito, "Mis compras" y el comprobante exigen sesión: sin ella llevan a ingresar y después vuelven a la página pedida. "Comprar ahora" y "Agregar al carrito" hacen lo mismo con el producto que se estaba viendo, y al volver completan la acción.

## Carrito

Cada usuario tiene un único carrito, guardado en la base: se conserva al salir y se ve desde cualquier navegador. Todas las rutas requieren `Authorization: Bearer <token>`; en Postman, copiá el encabezado `Authorization` de la respuesta de `/api/login`.

| Endpoint | Cuerpo JSON | Acción |
| --- | --- | --- |
| `GET /api/carrito` | | Obtiene el carrito del usuario, vacío si todavía no agregó nada. |
| `DELETE /api/carrito` | | Quita todos los productos. |
| `POST /api/carrito/items` | `{"productoId":1,"cantidad":2}` | Agrega unidades al producto. |
| `PATCH /api/carrito/items/1` | `{"cantidad":1}` | Reemplaza la cantidad. |
| `DELETE /api/carrito/items/1` | | Quita el producto. |

Cada operación exitosa devuelve el carrito con los subtotales y el total en centavos. Si la cantidad supera el stock actual, la API devuelve `409 STOCK_INSUFICIENTE`.

## Compras

Todas requieren `Authorization: Bearer <token>`.

| Endpoint | Acción |
| --- | --- |
| `POST /api/compras` | Confirma la compra ficticia del carrito del usuario, sin cuerpo. Devuelve `201` con el detalle. |
| `GET /api/compras` | Lista las compras del usuario, de la más reciente a la más antigua. |
| `GET /api/compras/1` | Devuelve el comprobante de una compra del usuario. Si no existe o es de otro usuario, responde `404 COMPRA_NO_ENCONTRADA`. |

Cada renglón del detalle trae `productoId`, `nombre`, `imagenUrl`, `cantidad`, `precioUnitarioCentavos` y `subtotalCentavos`, así el frontend puede mostrar el resumen sin pedir cada producto.

La confirmación guarda los precios unitarios del momento, descuenta el stock y vacía el carrito en una sola transacción. El historial se consulta con el token, desde cualquier navegador. Las compras hechas antes de la migración `008` no tenían usuario y no aparecen en ningún historial. La migración `009` borra los carritos anónimos que quedaban de la versión con cookie.

## Postman

Importá [postman/cilsa-tienda.postman_collection.json](postman/cilsa-tienda.postman_collection.json). Ejecutá primero **Auth > Iniciar sesión (demo)**: guarda el JWT en la variable `token` de la colección, y las carpetas Carrito y Compras lo envían solas como `Authorization: Bearer`. Cada pedido trae un test que revisa el código de respuesta, así que también se puede correr la colección completa con el Runner. Para apuntar a otro servidor, cambiá la variable `baseUrl`.

## Tests

Desde la raíz, con las dependencias instaladas:

```sh
npm test --prefix backend
npm test --prefix api
npm test --prefix web
npm run lint --prefix web
```

Los tests del backend y de la API usan `node:test` con repositorios y servicios falsos, así que no necesitan PostgreSQL. Los de la web usan Vitest y Testing Library. El CI de GitHub (`.github/workflows/tests.yml`) corre todo esto, más el build de la web, en cada push y pull request a `main`.
