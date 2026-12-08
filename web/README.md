# Web de la tienda CILSA

Frontend en React y Vite. La instalación, la base de datos y la API están en el [README principal](../README.md).

| Comando | Uso |
| --- | --- |
| `npm run dev` | Servidor de desarrollo con recarga en caliente. Necesita la API encendida: Vite reenvía `/api` a `http://localhost:3000`. |
| `npm run build` | Compila en `dist/`, que la API sirve en `http://localhost:3000`. |
| `npm run lint` | Revisa el código con ESLint. |
| `npm test` | Corre los tests de `src/App.test.jsx` con Vitest y Testing Library (sin API: los servicios se simulan). |

## Estructura

- `src/pages`: una página por ruta. El carrito, "Mis compras" y el comprobante exigen sesión (`RequiereSesion` en `App.jsx`).
- `src/context`: `SesionProvider` guarda el usuario y el JWT en `localStorage`; `CarritoProvider` pide el carrito solo con sesión iniciada.
- `src/services`: llamadas a la API con axios. `api.js` agrega el encabezado `Authorization` y cierra la sesión si la API responde `401 NO_AUTENTICADO`.
- `src/components`, `src/hooks` y `src/utils`: piezas compartidas entre páginas.
