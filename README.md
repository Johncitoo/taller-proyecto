# PG-MINUTAS

Proyecto Fullstack (React + NestJS) para gestión de minutas y proyecciones.

## Requisitos
- Node.js >= 22
- pnpm (recomendado) o npm
- MongoDB (puede ser local o Atlas). La aplicación espera `URI_MONGODB` y
  `MONGODB_DB_NAME`.

> Copie `.env.example` como `.env.development` y actualice sus valores,
> especialmente `URI_MONGODB`, `MONGODB_DB_NAME` y `JWT_SECRET`.

## Instalación
Recomendado (pnpm):

```powershell
pnpm install
pnpm run install:all
```

`install:all` instala dependencias en `client` y `server` además del root.

## Desarrollo (Frontend + Backend)
Desde la raíz del proyecto:

```powershell
pnpm run dev
```

Este script ejecuta en paralelo el cliente y el servidor (usa `concurrently`).

También se pueden ejecutar por separado:

Servidor:

```powershell
cd server
pnpm install
pnpm run start:dev
```

Cliente (React):

```powershell
cd client
pnpm install
pnpm start
```

## Build / Producción

Cliente:

```powershell
cd client
pnpm run build
```

Servidor:

```powershell
cd server
pnpm run build
pnpm run start:prod
```

## Docker

Docker Compose levanta el frontend y el backend. MongoDB no se ejecuta en
Docker: el backend se conecta al Atlas configurado en `.env.development`.

Antes de iniciar, cree `.env.development` desde `.env.example` y complete las
credenciales reales de MongoDB y JWT.

```powershell
docker compose up --build
```

También puede utilizar `pnpm run docker:up`.

Servicios disponibles:

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:3005/api/v1`
- Swagger: `http://localhost:3005/api/docs`

Para detenerlos:

```powershell
docker compose down
```

También puede utilizar `pnpm run docker:down`. Para seguir los logs:

```powershell
pnpm run docker:logs
```

El frontend utiliza Nginx para servir React y redirigir `/api` al contenedor
del backend. Las credenciales y archivos `.env` no se copian dentro de las
imágenes.

## Puertos y URLs importantes
- Cliente (React dev): `http://localhost:3000` (por defecto)
- Servidor (NestJS): `http://localhost:3005` (configurado para evitar el 3000)
- API base: `http://localhost:3005/api/v1`
- Swagger UI: `http://localhost:3005/api/docs` (documentación de la API, configurada en [server/src/main.ts](server/src/main.ts#L1))

> El servidor busca `.env.development` desde la raíz o desde `server`.
> Los scripts del backend usan `node --use-system-ca` para confiar en el
> almacén de certificados del sistema. `MONGODB_TLS_ALLOW_INVALID_CERTIFICATES`
> debe permanecer en `false`; actívelo únicamente como diagnóstico temporal.

## Tecnologías principales
- Frontend: React (create-react-app), Material UI, axios
- Backend: NestJS, Mongoose, Swagger (nestjs/swagger + swagger-ui-express)
- Base de datos: MongoDB (mongoose)

## Swagger
La API dispone de documentación Swagger en `GET /api/docs`. Use esa ruta para explorar los endpoints, probar recursos y ver contratos de request/response.

## Funcionamiento general
- El backend expone una API REST (`/api/v1`) que gestiona entidades como ingredientes, platos, menús, proyecciones y usuarios.
- El frontend consume la API para mostrar, crear y editar datos desde una interfaz React.
- Autenticación basada en JWT (ver configuración de `JWT_SECRET`).
- El sistema permite la creación de minutas semanales. Se debe confirmar el tipo del plato por cada uno de estos para la estructura alimentaria o desactivarla en caso de no uso 
- Cuando nutricionista crea una minuta semanal, administración recibe una
  notificación de revisión pendiente.
- Administración puede aprobar o rechazar la minuta con mensaje. Si aprueba,
  logística recibe aviso para revisar compra de ingredientes. Si rechaza,
  nutricionista recibe el motivo para corregir.

## Test de usuario

El flujo funcional de minutas y notificaciones está documentado en
[docs/test_usuario_minutas.md](docs/test_usuario_minutas.md).

La documentacion tecnica y funcional general del proyecto esta en
[docs/documentacion_proyecto.md](docs/documentacion_proyecto.md).

El detalle exhaustivo de los cambios incorporados está en
[docs/registro_cambios.md](docs/registro_cambios.md).

## Troubleshooting rápido
- Si el servidor no arranca, verifique que `URI_MONGODB` apunte a una base accesible.
- Para problemas de CORS/puertos, compruebe el `PORT` en `.env.development` y los orígenes permitidos en `server/src/main.ts`.

## ¿Qué más puedo hacer por ti?
Si quieres, puedo:
- Añadir un README más detallado por carpetas.
- Quitar ejemplos de credenciales sensibles del repo y añadir `.env.example`.
- Preparar un script de despliegue o Dockerfile.

---
Generado automáticamente: instrucciones básicas de compilación y ejecución.
