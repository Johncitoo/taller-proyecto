# Documentacion del proyecto PG-MINUTAS

El registro exhaustivo de cambios por commit se mantiene en
[registro_cambios.md](registro_cambios.md).

## Resumen

PG-MINUTAS es una aplicacion fullstack para gestionar minutas semanales,
platos, ingredientes, estructuras alimentarias, proyecciones, usuarios y el
flujo de aprobacion entre nutricionista, administracion y logistica.

Stack principal:

- Frontend: React, Material UI y axios.
- Backend: NestJS, JWT, guards por rol, Mongoose y Swagger.
- Base de datos: MongoDB Atlas o MongoDB externo configurado por `.env`.
- Docker: frontend y backend dockerizados. La base de datos queda fuera de
  Docker por decision del proyecto.

## Configuracion

El proyecto usa variables de entorno. Se debe copiar `.env.example` como
`.env.development` y completar:

- `URI_MONGODB`: cadena de conexion a MongoDB.
- `MONGODB_DB_NAME`: nombre de la base de datos.
- `JWT_SECRET`: secreto para firmar tokens.
- `PORT`: puerto del backend, por defecto `3005`.
- `CORS_ORIGINS`: origenes permitidos para el frontend.

Los scripts del backend usan `node --use-system-ca` para usar certificados del
sistema al conectar con MongoDB Atlas.

## Ejecucion

Instalacion:

```powershell
pnpm install
pnpm run install:all
```

Desarrollo:

```powershell
pnpm run dev
```

Docker:

```powershell
docker compose up --build
```

Servicios:

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:3005/api/v1`
- Swagger: `http://localhost:3005/api/docs`

## Roles

Roles soportados:

- `admin`: administra usuarios, aprueba o rechaza minutas y mantiene datos base.
- `nutricionista`: crea y edita minutas, platos, ingredientes y recetas.
- `logistica`: revisa minutas aprobadas y datos necesarios para compras.

El backend ahora valida roles reales con `RolesGuard` y el decorador `@Roles`.
Esto evita que un usuario autenticado pueda llamar endpoints de otro rol solo
porque conoce la URL.

## Seguridad de usuarios

Los endpoints `GET /user` y `GET /user/:id` ya no exponen el hash de
`password`. El servicio de usuarios excluye ese campo en listados, busquedas por
ID, creacion y actualizacion.

`findByUsername` sigue accediendo al hash internamente porque el login lo
necesita para validar la clave, pero ese resultado no se expone como respuesta
publica.

## Flujo de minutas

1. Nutricionista crea una minuta semanal.
2. La minuta queda con `estado: pendiente` y `aprobado: false`.
3. Administracion recibe la notificacion:
   `Minuta de esta semana pendiente de revisión`.
4. Administracion aprueba o rechaza desde `Aprobar Minuta`.
5. Si aprueba:
   - la semana queda `estado: aprobado`;
   - `aprobado` queda en `true`;
   - logistica recibe aviso para revisar compra de ingredientes.
6. Si rechaza:
   - la semana queda `estado: rechazado`;
   - se guarda el motivo;
   - nutricionista recibe aviso con el motivo.
7. Nutricionista entra a `Editar Minutas`, ve el motivo del rechazo, corrige la
   minuta y al guardar se reenvia a revision.

## Notificaciones

Las notificaciones soportan:

- destino por rol (`targetRole`);
- destino por usuario especifico (`targetUserId`);
- marcado como leida;
- archivado manual;
- limpieza de notificaciones leidas antiguas;
- `dedupeKey` para evitar duplicados cuando se reintenta una accion.

Endpoints principales:

- `GET /notificacion/mias`: devuelve notificaciones del rol/usuario autenticado
  (no archivadas, maximo 20). Acepta el query param opcional `?todas=true`
  para traer el historial completo, incluidas las archivadas (hasta 200), que
  usa la pagina de notificaciones.
- `PATCH /notificacion/:id/leida`: marca una notificacion como leida.
- `PATCH /notificacion/:id/archivar`: archiva una notificacion.
- `PATCH /notificacion/limpieza/leidas?dias=30`: archiva leidas antiguas, solo admin.

### Interfaz de notificaciones (frontend)

- `client/src/hooks/useNotificaciones.js`: hook compartido que centraliza el
  fetch, `marcar leida` y `archivar`, reutilizado por la campanita, la pagina
  de notificaciones y el popup de bienvenida.
- `client/src/components/NotificationBell.js`: icono de campanita en el
  `Header`, con contador de no leidas y un menu desplegable con las ultimas 5
  notificaciones (icono segun `tipo`, acciones rapidas, enlace `Ver todas`).
- `client/src/views/Notificaciones.js` (ruta `/notificaciones`): pagina
  dedicada con el historial completo, organizada en pestañas `No leidas`,
  `Leidas` y `Archivadas`.
- `client/src/components/LoginNotificationPopup.js`: se monta en `Home` y, la
  primera vez que el usuario llega tras iniciar sesion, muestra un dialogo con
  las notificaciones no leidas del rol si existen. Usa una bandera en
  `sessionStorage` (`notif_popup_shown`) para no repetirse en cada navegacion
  dentro de la misma sesion; se reinicia al cerrar sesion (`Header.js`) y al
  iniciar sesion de nuevo (`Login.js`).

## Logistica

Se agrego la vista `Minutas Aprobadas para Compra`, disponible en
`/logistica-compras`. Esta pantalla muestra las minutas aprobadas agrupadas por
semana, año y sucursal para que logistica pueda revisar los platos y preparar
la compra de ingredientes.

## Archivos principales modificados

- Backend:
  - `server/src/auth/decorators/roles.decorator.ts`
  - `server/src/auth/guards/roles.guard.ts`
  - `server/src/auth/auth.service.ts`
  - `server/src/auth/strategies/jwt.strategy.ts`
  - `server/src/user/user.service.ts`
  - `server/src/notificacion/*`
  - `server/src/menudiario/*`
  - controladores CRUD protegidos por rol.
- Frontend:
  - `client/src/components/Header.js`
  - `client/src/views/EditarMinuta.js`
  - `client/src/views/LogisticaCompras.js`
  - `client/src/views/Home.js`
  - `client/src/AppRouter.js`
- Documentacion:
  - `docs/test_usuario_minutas.md`
  - `docs/documentacion_proyecto.md`

## Verificacion realizada

Comandos ejecutados correctamente:

```powershell
pnpm --prefix server run build
pnpm --prefix client run build
```

El backend y el frontend compilan correctamente.
