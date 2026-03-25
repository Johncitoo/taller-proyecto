# PG-MINUTAS

Proyecto Fullstack (React + NestJS) para gestión de minutas y proyecciones.

## Requisitos
- Node.js >= 18
- pnpm (recomendado) o npm
- MongoDB (puede ser local o Atlas). La aplicación espera la variable de entorno `URI_MONGODB`.

> Nota: Existe un archivo de ejemplo de entorno en [server/.env.development](server/.env.development). Actualice sus valores (especialmente `URI_MONGODB` y `JWT_SECRET`) antes de ejecutar en su máquina.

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

## Puertos y URLs importantes
- Cliente (React dev): `http://localhost:3000` (por defecto)
- Servidor (NestJS): `http://localhost:3005` (configurado para evitar el 3000)
- API base: `http://localhost:3005/api/v1`
- Swagger UI: `http://localhost:3005/api/docs` (documentación de la API, configurada en [server/src/main.ts](server/src/main.ts#L1))

> Observación: el servidor intenta cargar un archivo `.env.development` (ver [server/.env.development](server/.env.development)). Asegúrese de definir `URI_MONGODB`, `JWT_SECRET`, `PORT` y otras variables necesarias.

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
