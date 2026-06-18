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

## Caso 4: lectura de notificaciones

1. Iniciar sesión con un usuario del rol notificado.
2. Revisar el bloque `Notificaciones` en el encabezado.
3. Presionar `Marcar leída`.
4. Resultado esperado:
   - La notificación cambia a leída.
   - Disminuye el contador de pendientes.
