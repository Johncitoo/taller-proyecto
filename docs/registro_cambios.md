# Notas de cambios implementados

Este documento resume las funcionalidades, correcciones y mejoras incorporadas
al proyecto después de los hallazgos iniciales. Su objetivo es dejar evidencia
del trabajo realizado y complementar la documentación funcional general.

## Avance del 18 de junio de 2026

Cambios incorporados en el commit `a0296f0`:

- 54 archivos agregados o modificados.
- 1.810 líneas agregadas y 268 eliminadas.
- Se incorporó el flujo completo de revisión de minutas, notificaciones,
  permisos por rol, vista de logística, ejecución con Docker y mejoras de
  configuración.

## Flujo de minutas

- Se incorporó el campo `estado` a la minuta con los valores `pendiente`,
  `aprobado` y `rechazado`.
- Las minutas nuevas se crean con `aprobado: false` y `estado: pendiente`.
- Se agregó `POST /menudiario/batch` para validar y guardar una semana completa
  en una sola solicitud.
- La creación semanal desde el frontend dejó de validar y guardar cada día por
  separado; ahora utiliza el endpoint por lote.
- Se agregaron respuestas de validación con índice, fecha, nombre de minuta y
  detalle del error.
- Se mejoraron los mensajes mostrados al usuario cuando falla una minuta
  específica del lote.
- Se agregó `PATCH /menudiario/Verificar/estado-semana` para aprobar o rechazar
  todos los días seleccionados de una semana.
- La aprobación guarda el mensaje, establece `aprobado: true` y cambia el
  estado a `aprobado`.
- El rechazo guarda el motivo, establece `aprobado: false` y cambia el estado a
  `rechazado`.
- Se agregó `PATCH /menudiario/Verificar/reenviar-revision` para devolver una
  semana corregida al estado `pendiente`.
- La edición permite completar días faltantes de una semana creando las minutas
  que todavía no existen.
- Al guardar una minuta editada se actualizan los días existentes, se crean los
  faltantes y luego se reenvía el conjunto a revisión.
- La vista de edición muestra el motivo del rechazo antes de volver a enviar la
  minuta.
- La aprobación dejó de realizar una solicitud por cada día y ahora procesa la
  semana con una sola operación del backend.
- El esquema de minutas conserva el índice único compuesto por fecha, semana y
  sucursal.
- Las interfaces de minutas ahora declaran `semana`, `year` y `aprobado`.

Archivos principales:

- `server/src/menudiario/menudiario.controller.ts`
- `server/src/menudiario/menudiario.service.ts`
- `server/src/menudiario/menudiario.module.ts`
- `server/src/menudiario/schema/menudiario.schema.ts`
- `server/src/menudiario/dto/menudiario.dto.ts`
- `server/src/common/interfaces/menudiario.interface.ts`
- `client/src/views/CrearMinuta.js`
- `client/src/views/EditarMinuta.js`
- `client/src/views/Aprobar.js`

## Reglas de platos y estructura alimentaria

- Se normalizan categorías, familias y cortes a mayúsculas y sin tildes para
  evitar diferencias como `GUARNICIÓN` y `GUARNICION`.
- Se corrigió la interfaz de plato para utilizar `tipo_corte` en lugar de
  `corteqlo`.
- El filtrado por estructura compara categoría, familia y tipo de corte
  normalizados.
- Si una categoría no tiene reglas de estructura configuradas, sus platos no
  se eliminan automáticamente.
- Si no existe estructura para una semana y día, el backend devuelve los platos
  disponibles sin aplicar ese filtro.
- El frontend también intenta recuperar platos sin filtro cuando no encuentra
  una estructura.
- Se preserva en los selectores el plato ya elegido aunque actualmente no forme
  parte de las opciones filtradas.
- Las consultas de repetición ahora consideran únicamente minutas anteriores a
  la fecha evaluada.
- Se agregaron mensajes con los nombres de platos de fondo, restrictivos o
  ensaladas repetidos.
- La lista de categorías al crear platos combina las categorías por defecto y
  las existentes, eliminando duplicados.
- Antes de crear un plato se normaliza su categoría.

Archivos principales:

- `server/src/menudiario/menudiario.controller.ts`
- `server/src/menudiario/menudiario.service.ts`
- `server/src/common/interfaces/plato.interface.ts`
- `client/src/views/CrearMinuta.js`
- `client/src/views/EditarMinuta.js`
- `client/src/views/Platos.js`

## Notificaciones

- Se creó el módulo completo de notificaciones con controlador, servicio,
  esquema, interfaz y registro de modelo.
- Las notificaciones pueden dirigirse a un rol o a un usuario específico.
- Se soportan los tipos `minuta_pendiente`, `minuta_aprobada`,
  `minuta_rechazada` y `minuta_reenviada`.
- Se agregaron estados de lectura y archivo.
- `dedupeKey` evita crear duplicados para el mismo estado, semana, año y
  sucursal.
- La creación de una semana notifica a administración.
- La aprobación notifica a logística.
- El rechazo notifica a nutricionista con el motivo.
- El reenvío de una corrección vuelve a notificar a administración.
- Se agregaron endpoints para consultar notificaciones propias, consultar por
  rol como administrador, marcar como leída, archivar y limpiar notificaciones
  leídas antiguas.
- El encabezado del frontend muestra hasta cinco notificaciones y el contador
  de no leídas.
- Desde el encabezado se puede marcar una notificación como leída o archivarla.

Archivos agregados:

- `server/src/notificacion/notificacion.controller.ts`
- `server/src/notificacion/notificacion.module.ts`
- `server/src/notificacion/notificacion.service.ts`
- `server/src/notificacion/schema/notificacion.schema.ts`
- `server/src/common/interfaces/notificacion.interface.ts`

Archivos integrados:

- `server/src/app.module.ts`
- `server/src/common/models/models.ts`
- `server/src/menudiario/menudiario.module.ts`
- `server/src/menudiario/menudiario.service.ts`
- `client/src/components/Header.js`

## Autenticación, usuarios y permisos

- Se creó el decorador `@Roles` y el `RolesGuard`.
- El JWT ahora conserva el rol y la estrategia JWT lo entrega como parte de
  `req.user`.
- La creación de usuarios mediante `POST /auth/signup` quedó restringida a
  administradores autenticados.
- Los servicios de usuario eliminan el hash de contraseña de las respuestas de
  creación, listado, consulta y actualización.
- La actualización de usuario conserva la contraseña existente cuando no se
  envía una nueva.
- Los controladores protegidos ahora combinan `JwtAuthGuard` y `RolesGuard`.
- Lectura general disponible según controlador para `admin`, `nutricionista` y
  `logistica`.
- Creación y edición de platos, ingredientes, recetas y relaciones
  ingrediente-plato permitidas a `admin` y `nutricionista`.
- Eliminación de esos recursos restringida a `admin`.
- Administración de sucursales, estructuras, proyecciones y usuarios
  restringida a `admin`, con las excepciones de lectura necesarias.
- Creación y edición de minutas permitidas a `admin` y `nutricionista`.
- Eliminación y aprobación de minutas restringidas a `admin`.

Archivos agregados:

- `server/src/auth/decorators/roles.decorator.ts`
- `server/src/auth/guards/roles.guard.ts`

Controladores actualizados:

- `server/src/Ingredientexplato/ingredientexplato.controller.ts`
- `server/src/estructura/estructura.controller.ts`
- `server/src/ingrediente/ingrediente.controller.ts`
- `server/src/menudiario/menudiario.controller.ts`
- `server/src/plato/plato.controller.ts`
- `server/src/proyeccion/proyeccion.controller.ts`
- `server/src/receta/receta.controller.ts`
- `server/src/sucursal/sucursal.controller.ts`
- `server/src/user/user.controller.ts`

## Logística

- Se creó la vista `LogisticaCompras`.
- La vista consulta sucursales y minutas, conserva solamente las aprobadas y las
  agrupa por año, semana y sucursal.
- Se reutiliza la tabla de minutas para presentar los platos aprobados.
- Se agregó la ruta protegida por autenticación `/logistica-compras`.
- Se agregó el acceso `Minutas Aprobadas para Compra` en el inicio de
  administración y logística.

Archivos:

- `client/src/views/LogisticaCompras.js`
- `client/src/AppRouter.js`
- `client/src/views/Home.js`

## Configuración del backend

- `ConfigModule` busca `.env.development` tanto desde la raíz como desde
  `server`.
- La conexión de Mongoose pasó a `forRootAsync` y valida que exista
  `URI_MONGODB`.
- Se agregaron `MONGODB_DB_NAME`, tiempo de espera de conexión y configuración
  explícita de certificados TLS.
- Los orígenes CORS ahora se obtienen desde `CORS_ORIGINS`.
- El puerto se obtiene desde `PORT` y conserva `3005` como valor por defecto.
- El `ValidationPipe` global ahora transforma valores según sus DTO.
- Se simplificaron los mensajes de arranque y errores fatales.
- Los scripts de Nest y prueba de MongoDB utilizan `node --use-system-ca`.
- `test-mongo.js` dejó de contener una URI con credenciales y ahora lee el
  entorno.
- Se agregaron dependencias explícitas de `class-transformer` y
  `class-validator`.
- La compilación del backend excluye pruebas y desactiva declaraciones e
  incrementalidad.

Archivos:

- `.env.example`
- `server/src/app.module.ts`
- `server/src/main.ts`
- `server/package.json`
- `server/pnpm-lock.yaml`
- `server/test-mongo.js`
- `server/tsconfig.build.json`

## Docker y ejecución

- Se agregó un Dockerfile multietapa para el backend.
- Se agregó un Dockerfile multietapa para compilar React y servirlo con Nginx.
- Nginx sirve la aplicación SPA y redirige `/api/` al servicio backend.
- Se agregó `compose.yaml` con frontend, backend, puertos, reinicio automático y
  healthcheck.
- MongoDB permanece como servicio externo configurado mediante variables de
  entorno.
- Se agregaron `.dockerignore` independientes para cliente y servidor.
- Se fijó `pnpm@10.33.0` como administrador de paquetes en los tres
  `package.json`.
- Se agregaron los scripts raíz `docker:up`, `docker:down` y `docker:logs`.
- Se agregó `.env.example` sin credenciales reales.

Archivos agregados:

- `.env.example`
- `compose.yaml`
- `client/Dockerfile`
- `client/nginx.conf`
- `client/.dockerignore`
- `server/Dockerfile`
- `server/.dockerignore`

## Datos de demostración

- Se agregó un script idempotente para cargar datos realistas mediante la API.
- El script inicia sesión con credenciales proporcionadas por variables de
  entorno.
- Crea ingredientes faltantes, crea o actualiza platos y genera relaciones
  ingrediente-plato faltantes.
- Incluye platos de fondo, guarniciones, alternativas hipocalóricas,
  veganas/vegetarianas, ensaladas, sopas, cremas y postres.
- Al finalizar informa cantidades creadas o actualizadas y platos activos por
  categoría.

Archivo:

- `scripts/seed-realistic-menu-data.mjs`

Variables requeridas:

- `SEED_ADMIN_USERNAME`
- `SEED_ADMIN_PASSWORD`
- `SEED_API_URL` opcional; por defecto `http://localhost:3005/api/v1/`

## Documentación

- Se amplió `README.md` con instalación, desarrollo, producción, Docker,
  variables de entorno, URLs y solución de problemas.
- Se creó la documentación técnica y funcional general.
- Se creó un guion de prueba de usuario para creación, aprobación, rechazo y
  lectura de notificaciones.

Archivos:

- `README.md`
- `docs/documentacion_proyecto.md`
- `docs/test_usuario_minutas.md`

## Verificación realizada

Se comprobaron las compilaciones de producción mediante:

```powershell
pnpm --prefix server run build
pnpm --prefix client run build
```

Resultado: backend y frontend compilan correctamente.

## Correcciones posteriores de reportes y minutas

- Se habilitó a `nutricionista` para crear proyecciones desde la pantalla
  `Generar Reporte`, manteniendo la autorización por rol en el backend.
- Se activó `customParseFormat` de Day.js para interpretar correctamente fechas
  en formatos `YYYY-MM-DD` y `DD-MM-YYYY` al exportar reportes de insumos.
- El controlador de proyecciones conserva ahora el código HTTP de las
  excepciones conocidas en lugar de convertir todas las respuestas en error
  `500`.
- El botón de generación de reportes vuelve a su estado normal al finalizar la
  solicitud, tanto si fue exitosa como si ocurrió un error.
- La disponibilidad de platos de fondo utiliza correctamente una ventana de 84
  días, equivalente a 12 semanas.
- El endpoint para agregar un plato a una minuta recibe `fila` desde el cuerpo
  de la solicitud y valida que el dato esté presente.
- El mensaje residual `Passenger Not Found` fue reemplazado por
  `Plato no encontrado`.
- Los imports de Day.js y `customParseFormat` se adaptaron al formato CommonJS
  utilizado por NestJS en producción, evitando el reinicio continuo del
  contenedor backend.
- Se reconstruyeron los servicios Docker y se verificó el backend en estado
  `healthy`, con frontend y API respondiendo correctamente.

Archivos:

- `server/src/proyeccion/proyeccion.controller.ts`
- `server/src/proyeccion/proyeccion.service.ts`
- `server/src/menudiario/menudiario.controller.ts`
- `server/src/menudiario/menudiario.service.ts`
- `client/src/views/GenerarReporte.js`

## Rediseño de notificaciones: campanita, página dedicada y aviso de bienvenida (02 de julio de 2026)

El flujo de negocio de notificaciones (creación → aviso a administración,
aprobación → aviso a logística, rechazo → aviso a nutricionista con motivo) ya
funcionaba correctamente; este cambio mejora la experiencia alrededor de esas
notificaciones, que antes vivían solo como texto plano dentro del dropdown de
perfil del encabezado.

- Se extendió `findForUser` en `notificacion.service.ts` para aceptar
  `includeArchived` y `limit`, sin cambiar el comportamiento por defecto.
- `GET /notificacion/mias` acepta el query param opcional `?todas=true` para
  traer el historial completo (incluidas archivadas, hasta 200), usado por la
  nueva página de notificaciones.
- Se creó el hook `useNotificaciones` para centralizar el fetch, marcar como
  leída y archivar, reutilizado por la campanita, la página y el popup.
- Se agregó `NotificationBell`: ícono de campanita con contador de no leídas y
  menú desplegable con las últimas 5 notificaciones, reemplazando el bloque de
  texto plano que antes estaba embebido en `Header.js`.
- Se agregó la página `/notificaciones` con pestañas `No leídas`, `Leídas` y
  `Archivadas`, mostrando el historial completo.
- Se agregó `LoginNotificationPopup`: al llegar a `Home` tras iniciar sesión,
  si el rol tiene notificaciones no leídas se muestra un diálogo emergente una
  única vez por sesión (controlado con `sessionStorage`), con acceso directo a
  la página de notificaciones.
- Se agregó un botón `Ver Notificaciones` en `Home` para todos los roles.

Archivos agregados:

- `client/src/hooks/useNotificaciones.js`
- `client/src/components/NotificationBell.js`
- `client/src/components/LoginNotificationPopup.js`
- `client/src/views/Notificaciones.js`
- `client/src/views/styles/Notificaciones.css`

Archivos modificados:

- `server/src/notificacion/notificacion.service.ts`
- `server/src/notificacion/notificacion.controller.ts`
- `client/src/components/Header.js`
- `client/src/views/Home.js`
- `client/src/auth/Login.js`
- `client/src/AppRouter.js`

Verificación: `nest build` (backend) y `react-scripts build` (frontend)
compilan sin errores nuevos.
