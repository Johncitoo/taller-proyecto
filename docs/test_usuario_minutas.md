# Test de usuario: flujo de minutas y notificaciones

## Objetivo

Validar que una minuta creada por nutricionista notifica a administración,
que administración puede aprobar o rechazar con mensaje, y que logística recibe
aviso cuando una minuta queda aprobada para revisar compra de ingredientes.

## Usuarios de prueba

- Nutricionista: `Nutri1`
- Administrador: `Cris`
- Logística: usuario con rol `logistica`

## Caso 1: creación de minuta semanal

1. Iniciar sesión como nutricionista.
2. Ir a `Crear Minuta Semanal`.
3. Seleccionar semana, sucursal y platos.
4. Crear la minuta.
5. Resultado esperado:
   - La minuta queda en estado `pendiente`.
   - Administración recibe la notificación:
     `Minuta de esta semana pendiente de revisión`.

## Caso 2: aprobación de minuta

1. Iniciar sesión como administrador.
2. Ir a `Aprobar Minuta`.
3. Seleccionar la semana/sucursal pendiente.
4. Presionar `Aprobar Menú`.
5. Confirmar o editar el mensaje de aprobación.
6. Resultado esperado:
   - Todas las minutas de esa semana/sucursal quedan `aprobado: true`.
   - El estado queda `aprobado`.
   - Se guarda el mensaje de aprobación.
   - Logística recibe una notificación para revisar compra de ingredientes.

## Caso 3: rechazo de minuta

1. Iniciar sesión como administrador.
2. Ir a `Aprobar Minuta`.
3. Seleccionar la semana/sucursal pendiente.
4. Presionar `Rechazar Menú`.
5. Ingresar el motivo del rechazo.
6. Resultado esperado:
   - Todas las minutas de esa semana/sucursal quedan `aprobado: false`.
   - El estado queda `rechazado`.
   - Se guarda el motivo de rechazo.
   - Nutricionista recibe una notificación con el motivo.
   - La minuta puede revisarse desde `Editar Minutas`.

## Caso 4: lectura de notificaciones desde la campanita

1. Iniciar sesión con un usuario del rol notificado.
2. Revisar el ícono de campanita (con contador de no leídas) en el encabezado.
3. Presionar la campanita para desplegar las últimas 5 notificaciones.
4. Presionar `Marcar leída`.
5. Resultado esperado:
   - La notificación cambia a leída y deja de resaltarse en amarillo.
   - Disminuye el contador de la campanita.

## Caso 5: notificación emergente al iniciar sesión

1. Generar una notificación no leída para un rol (por ejemplo, crear una
   minuta como nutricionista para que el admin reciba el aviso).
2. Iniciar sesión con el usuario de ese rol (o cerrar sesión y volver a
   entrar si ya estaba logueado).
3. Resultado esperado:
   - Al llegar a `Home`, aparece automáticamente un diálogo emergente
     indicando "Tienes N notificación(es) nueva(s)" con el título y mensaje
     de cada una (hasta 5).
   - El diálogo ofrece `Ver todas` (navega a `/notificaciones`) y
     `Entendido` (lo cierra sin marcar como leída).
   - Si se navega dentro de la app y se vuelve a `Home` sin cerrar sesión,
     el popup no debe reaparecer (solo se muestra una vez por inicio de
     sesión).
   - Al cerrar sesión y volver a entrar, el popup puede volver a aparecer si
     quedan notificaciones no leídas.

## Caso 6: página de notificaciones

1. Iniciar sesión con cualquier rol.
2. Ir a `Ver Notificaciones` desde `Home`, o presionar `Ver todas` desde la
   campanita o el popup de bienvenida.
3. Resultado esperado:
   - Se muestra la página `/notificaciones` con tres pestañas: `No leídas`,
     `Leídas` y `Archivadas`.
   - Cada notificación muestra ícono según tipo, título, mensaje y fecha.
   - Presionar `Marcar leída` mueve la notificación de la pestaña `No
     leídas` a `Leídas`.
   - Presionar `Archivar` la mueve a la pestaña `Archivadas` (a diferencia
     de la campanita, aquí no desaparece de la lista, solo cambia de
     pestaña).
