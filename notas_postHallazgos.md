# Notas post-hallazgos

Errores encontrados que no estaban en [notas_hallazgos.md](notas_hallazgos.md) y como se solucionaron.

## Lista de hallazgos
- Backend URL indefinida en el login (se intentaba `undefinedauth/signin` por falta de `REACT_APP_BACK_URL`).
  - Solucion: crear [client/.env](client/.env) con `REACT_APP_BACK_URL=http://localhost:3005/api/v1/`.
- `ConfigModule` no cargaba las variables en el flujo de desarrollo.
  - Causa: el `envFilePath` original era relativo al `cwd` del proceso. Como
    `pnpm run dev` y `pnpm run start:dev` dejan el cwd en `server/`, la entrada
    `'.env.development'` resolvia a `server/.env.development` y la entrada
    `'server/.env.development'` a `server/server/.env.development` (que nunca
    existe). El `.env.development` de la raiz solo lo usa Docker, que lo inyecta
    directo via `env_file` en `compose.yaml`. Por eso, si solo se creaba el
    `.env.development` de la raiz, el backend arrancaba sin variables y fallaba
    con `JwtStrategy requires a secret or key`.
  - Solucion: crear el archivo con las variables (`URI_MONGODB`, `JWT_SECRET`,
    `PORT`, etc.) en [server/.env.development](server/.env.development), que es el
    que realmente se lee en desarrollo. Ademas, el `envFilePath` en
    [server/src/app.module.ts](server/src/app.module.ts) se cambio a rutas
    absolutas basadas en `__dirname`, de modo que carga tanto
    `server/.env.development` como el `.env.development` de la raiz sin depender
    del cwd desde donde se lance el proceso.
- JWT fallaba al firmar por falta de `EXPIRES_IN` y `APP_URL`.
  - Solucion: agregar `EXPIRES_IN=1d` y `APP_URL=http://localhost:3000` en [/.env.development](.env.development) y [server/.env.development](server/.env.development).
- Logs de error del backend no mostraban el detalle (solo `{}`).
  - Solucion: ajustar el filtro para imprimir `stack` o `message` en [server/src/common/filters/http-exception.filter.ts](server/src/common/filters/http-exception.filter.ts).
- Frontend llamaba APIs hardcodeadas a `http://localhost:3000/api/v1/...` en varias vistas (404 al backend).
  - Solucion: reemplazar por `REACT_APP_BACK_URL` en [client/src/views/Ingredientes.js](client/src/views/Ingredientes.js), [client/src/views/EstructuraAlimentaria.js](client/src/views/EstructuraAlimentaria.js) y [client/src/views/Platos.js](client/src/views/Platos.js).
- Pantalla Editar Minuta quedaba en loading cuando no habia minutas.
  - Solucion: apagar `loading` en el `finally` de carga, inicializar year/week y mostrar mensaje vacio en [client/src/views/EditarMinuta.js](client/src/views/EditarMinuta.js).

## Decisiones tomadas
- (pendiente)

## Pendientes
- (pendiente)
