# Notificaciones por rol en el flujo de minutas

Esta funcionalidad conecta el flujo de aprobación de minutas con un sistema de
avisos. Cada vez que una minuta cambia de estado, se genera una notificación
para el rol que tiene que actuar después. La idea es que nadie tenga que estar
revisando manualmente si hay algo pendiente: el aviso llega solo.

El documento explica cómo funciona por dentro para que puedas modificarlo o
seguir construyendo encima.


## El flujo, en palabras

Hay tres roles: **nutricionista**, **admin** y **logistica**. El rol se guarda en
el usuario y viaja dentro del JWT; el acceso a los endpoints se controla con
`@Roles(...)` y el `RolesGuard` (en `server/src/auth/`).

El recorrido normal de una minuta es:

1. El **nutricionista** crea la minuta de la semana. Queda en estado `pendiente`
   y le llega un aviso al **admin** ("Minuta pendiente de revisión").
2. El **admin** la revisa y decide:
   - Si la **aprueba**, se avisa a **logistica** para que gestione la compra de
     ingredientes.
   - Si la **rechaza**, tiene que escribir un motivo, y ese motivo le llega al
     **nutricionista**.
3. Si fue rechazada, el nutricionista la corrige y la reenvía. Vuelve a
   `pendiente` y el admin recibe otro aviso.

Cada aviso es un documento en la colección `notificaciones`, dirigido a un rol.
Los cuatro tipos posibles son `minuta_pendiente`, `minuta_aprobada`,
`minuta_rechazada` y `minuta_reenviada`.

Algo importante para entender el diseño: **el frontend nunca decide a quién
notificar**. Solo pide "mis notificaciones" y el backend le devuelve las que le
tocan según el rol/usuario del token. Toda la lógica de negocio está en el
servidor.


## Dónde se generan los avisos

Los disparadores están en `server/src/menudiario/menudiario.service.ts`, dentro
de los métodos que cambian el estado de la minuta. No hay que llamar a nada desde
el frontend, sale solo al cambiar de estado:

| Método                     | Cuándo se ejecuta                        | A quién avisa   | Tipo               |
| -------------------------- | ---------------------------------------- | --------------- | ------------------ |
| `createBatch()`            | El nutricionista crea la semana          | admin           | `minuta_pendiente` |
| `actualizarEstadoSemana()` | El admin aprueba                         | logistica       | `minuta_aprobada`  |
| `actualizarEstadoSemana()` | El admin rechaza (con motivo)            | nutricionista   | `minuta_rechazada` |
| `reenviarRevisionSemana()` | El nutricionista corrige y reenvía       | admin           | `minuta_reenviada` |

Ojo con un detalle: las minutas se crean siempre por lote desde el frontend
(`POST /menudiario/batch`), por eso el aviso vive en `createBatch()`. El método
`create()` de una sola minuta no notifica nada. Si en algún momento se empieza a
usar la creación individual, hay que agregar ahí la llamada.


## El backend

### La colección `notificaciones`

Definida en `server/src/notificacion/schema/notificacion.schema.ts`. Los campos
que importan:

- `targetRole` — a qué rol va dirigida (`admin`, `nutricionista` o `logistica`).
- `targetUserId` — opcional, por si se quiere notificar a un usuario puntual en
  vez de a todo un rol.
- `titulo` y `mensaje` — el contenido. En los rechazos, el motivo va en el mensaje.
- `tipo` — uno de los cuatro tipos de arriba.
- `leida` y `archivada` — banderas de estado.
- `dedupeKey` — clave única para no duplicar avisos (ver abajo).
- `metadata` — datos de contexto: semana, año, sucursal, ids de las minutas.

Un usuario ve una notificación si su rol coincide con `targetRole` **o** si su id
coincide con `targetUserId`.

### El servicio

`server/src/notificacion/notificacion.service.ts` tiene lo esperable: `create`,
`findForUser`, `findByRole`, `markAsRead`, `archive` y `archiveReadOlderThan`
(una limpieza en lote de las leídas viejas).

`findForUser` acepta opciones `includeArchived` y `limit`. Por defecto trae solo
las activas (máx. 20), que es lo que necesita la campana. Cuando la página del
historial pide todo, pasa `includeArchived: true` y sube el límite.

### Deduplicación

`create` recibe una `dedupeKey` y hace un `findOneAndUpdate` con `upsert`. Así, si
por alguna razón se dispara dos veces el mismo aviso (por ejemplo, aprobar la
misma semana dos veces), se actualiza el existente en lugar de crear otro. La
clave tiene el formato:

```
minuta:<estado>:<year>:<semana>:<id_sucursal>
```

El índice `unique` + `sparse` sobre `dedupeKey` lo refuerza a nivel de Mongo.

### Endpoints

Todos cuelgan de `/api/v1` y piden token. El que más se usa es el primero:

| Ruta                                          | Rol       | Para qué                                        |
| --------------------------------------------- | --------- | ----------------------------------------------- |
| `GET /notificacion/mias`                      | cualquiera| Las notificaciones activas del usuario (máx 20).|
| `GET /notificacion/mias?todas=true`           | cualquiera| El historial completo, con archivadas (máx 200).|
| `PATCH /notificacion/:id/leida`               | cualquiera| Marcar una como leída.                          |
| `PATCH /notificacion/:id/archivar`            | cualquiera| Archivarla.                                     |
| `GET /notificacion/rol/:role`                 | admin     | Ver las notificaciones de un rol.               |
| `PATCH /notificacion/limpieza/leidas?dias=30` | admin     | Archivar en lote las leídas antiguas.           |

La diferencia entre la campana y la página es justamente el `?todas=true`: la
campana muestra las activas, la página muestra el historial entero.


## El frontend

Toda la comunicación con el backend está en un solo hook,
`client/src/hooks/useNotificaciones.js`, para no repetir el mismo código de axios
en tres lugares. Devuelve las notificaciones, el contador de no leídas, y las
funciones `markAsRead`, `archive` y `refetch`. Se le pasa `{ todas: true }`
cuando se quiere el historial completo.

Sobre ese hook se montan tres piezas de UI:

**La campana** (`components/NotificationBell.js`) va en el `Header`, así que está
en todas las pantallas. Muestra un badge con el número de no leídas y, al
abrirla, las últimas cinco notificaciones con acciones rápidas. Este archivo
también exporta dos mapas que reutilizan las otras piezas:

- `TIPO_ICONOS`: el ícono y color de cada tipo.
- `TIPO_RUTAS`: a dónde lleva el botón "Ir a…" de cada tipo. Un `minuta_pendiente`
  o `minuta_reenviada` lleva a `/aprobarmenu`, un `minuta_rechazada` a
  `/editarmenu`, y un `minuta_aprobada` a `/logistica-compras`.

**La página** (`views/Notificaciones.js`, ruta `/notificaciones`) usa el hook con
`todas: true` y separa las notificaciones en tres pestañas: no leídas, leídas y
archivadas. Es el lugar para ver el historial completo.

**El popup de bienvenida** (`components/LoginNotificationPopup.js`) se monta en
`Home`. Cuando entras después de iniciar sesión, si tu rol tiene avisos sin leer,
te salta un diálogo con el resumen. Se muestra una sola vez por sesión: usa una
bandera en `sessionStorage` (`notif_popup_shown`) que se limpia al hacer login y
al cerrar sesión, para que vuelva a aparecer la próxima vez que entres si hay
novedades.

El resto son ajustes de integración: `Header.js` monta la campana, `Home.js`
monta el popup y el botón "Ver Notificaciones", `Login.js` limpia la bandera del
popup, y `AppRouter.js` registra la ruta `/notificaciones`.


## Agregar un tipo nuevo de notificación

Si en el futuro hay una transición nueva que deba avisar a alguien:

1. Agregá el valor al `enum` de `tipo` en `notificacion.schema.ts`.
2. Llamá a `notificacionService.create({ targetRole, titulo, mensaje, tipo,
   dedupeKey, metadata })` desde donde ocurra el cambio de estado.
3. Si querés que se vea bien en la UI, agregá el tipo a `TIPO_ICONOS` (para el
   ícono) y, si necesita un botón de redirección, a `TIPO_RUTAS`, ambos en
   `NotificationBell.js`.

No hay que tocar el hook, la página ni el popup: todos leen esos mapas.


## Probarlo localmente

Con `pnpm run dev` levantás frontend (3000) y backend (3005). Necesitás acceso a
Mongo, configurado en `server/.env.development`.

Para ver el flujo completo conviene tener un usuario de cada rol:

1. Entrá como nutricionista y creá una minuta. Al admin le tiene que llegar el
   aviso de "pendiente" (lo ves en la campana y en el popup al iniciar sesión).
2. Entrá como admin, andá a *Aprobar Minuta* y aprobá o rechazá con mensaje. Si
   aprobás, a logística le llega el aviso y la minuta aparece en *Minutas
   Aprobadas para Compra*. Si rechazás, al nutricionista le llega el motivo con el
   botón para ir a corregirla.
3. En cada rol, revisá la campana, la página `/notificaciones` (pestañas y
   archivar) y los botones "Ir a…".


## Archivos

Backend:
- `server/src/notificacion/` — schema, service y controller.
- `server/src/menudiario/menudiario.service.ts` — los disparadores del flujo.
- `server/src/auth/` — JWT, `@Roles` y `RolesGuard`.

Frontend:
- `client/src/hooks/useNotificaciones.js`
- `client/src/components/NotificationBell.js`
- `client/src/components/LoginNotificationPopup.js`
- `client/src/views/Notificaciones.js`
- `client/src/components/Header.js`, `client/src/views/Home.js`,
  `client/src/auth/Login.js`, `client/src/AppRouter.js`
