# Walkthrough para el profesor — Trampas y errores inyectados

Este documento lista, de forma explícita, todas las trampas, errores y degradaciones aplicadas al repositorio para facilitar la evaluación.

Resumen (errores principales):
- Errores de compilación / imports faltantes: se ha comentado la importación de `ConfigModule` en `server/src/app.module.ts` y se han comentado imports de Swagger en `server/src/main.ts`. Esto provocará errores de compilación al referenciar símbolos no definidos.
- Configuración degradada (hardcoded): en `server/src/app.module.ts` se añadió una llamada a `MongooseModule.forRoot` con una URI hardcodeada (`mongodb://hardcoded:fakepass@localhost:27017/pg_minutas_training`) y otra llamada adicional con `process.env.URI_MONGODB` y opciones contradictorias (`autoIndex: true` vs `autoIndex: false`).
- Inyección de dependencias rota: en `server/src/menudiario/menudiario.service.ts` se comentó la importación de `InjectModel`, lo que provocará fallas en la inyección de modelos por Nest.
- Lógica equivocada: el método `create` en `menudiario.service.ts` fue modificado para guardar el documento en `ingredientexplatoModel` en lugar de `model` (guarda en colección equivocada).
- Manejo de errores pobre: se reemplazó una excepción `BadRequestException` por `throw new Error('Error inesperado')` para crear mensajes genéricos y no informativos.
- Comentarios nocivos: se añadieron comentarios redundantes que explican lo obvio para fomentar limpieza durante refactor.

Fase a fase (sugerido para evaluación):

Fase 0 — Levantamiento inicial (Errores de compilación)
- Objetivo: detectar y corregir los errores que impiden que la app arranque.
- Tareas del alumno:
  - Restaurar/importar `ConfigModule` en `server/src/app.module.ts` o ajustar referencias.
  - Restaurar imports de Swagger en `server/src/main.ts` o comentar su uso de forma coherente.
  - Asegurarse de que `@InjectModel` está importado y disponible en servicios que lo usan.

Fase 1 — Refactorizar `create` de menús/minutas (spaghetti)
- Objetivo: reestructurar el método `create` en `server/src/menudiario/menudiario.service.ts` usando principios SOLID y separando responsabilidades.
- Tareas del alumno:
  - Extraer validaciones (existencia de menú, repetición de platos) a métodos privados o a una clase de validación.
  - Reimplementar la creación para usar el `model` correcto y asegurar transaccionalidad/consistencia.
  - Añadir pruebas unitarias para validaciones y creación.

Fase 2 — Corregir configuración e infraestructura
- Objetivo: eliminar hardcodes y restaurar uso de variables de entorno.
- Tareas del alumno:
  - Remover la URI hardcodeada y documentar variables necesarias en `.env.example`.
  - Unificar la configuración de Mongoose (quitar duplicados y opciones contradictorias).

Fase 3 — Mejorar manejo de errores y logging
- Objetivo: volver a excepciones específicas y añadir logging estructurado.
- Tareas del alumno:
  - Reemplazar `throw new Error('Error inesperado')` por `BadRequestException`/`NotFoundException` según corresponda.
  - Añadir logs con contexto (id de request, payload parcial) sin exponer secretos.

Fase 4 — Limpieza de deuda técnica
- Objetivo: eliminar comentarios nocivos, duplicaciones y endpoints redundantes.
- Tareas del alumno:
  - Identificar y eliminar métodos duplicados.
  - Aplicar DRY y mover utilidades comunes a helpers o servicios.

Notas del profesor (claves de evaluación):
- Puntos a verificar en cada entrega: pruebas que cubran flujos críticos, PR limpio con descripción, cambios pequeños y revertibles.
- Compruebe que no se introduzcan credenciales reales en commits; acepte `.env.example` con placeholders.

Lista detallada de cambios aplicados (archivos y lo que se modificó):
- `server/src/app.module.ts`
  - Comentada importación de `ConfigModule`.
  - Añadida llamada a `MongooseModule.forRoot` con URI hardcodeada.
  - Conservada la llamada original a `MongooseModule.forRoot(process.env.URI_MONGODB)` con opciones contradictorias.
- `server/src/main.ts`
  - Comentados imports de `DocumentBuilder` y `SwaggerModule` y la inicialización de Swagger.
- `server/src/menudiario/menudiario.service.ts`
  - Comentada importación de `InjectModel`.
  - El `create` ahora persiste en `ingredientexplatoModel` (colección equivocada).
  - Reemplazo de `BadRequestException` por `Error('Error inesperado')` en una validación.
  - Comentarios redundantes añadidos.
- `server/src/menudiario/menudiario.controller.ts`
  - Añadidos endpoints duplicados: `GET /menudiario/all` y `GET /menudiario/lista` que hacen exactamente lo mismo que `GET /menudiario`.
  - Añadido endpoint confuso `GET /menudiario/ingredientes-por-que-si` que devuelve datos de la colección equivocada (llama a un método malicioso del servicio).
- `server/src/menudiario/menudiario.service.ts` (cambios adicionales)
  - Añadido método duplicado `listAllMenus()` que replica la lógica de `findAll()` (debt: duplicación).
  - Añadido método `getAllIngredientExplato()` que intenta leer desde `ingredientexplatoModel` (modelo no inyectado; provocará error en runtime/DI).
  - Añadido método `safeGetMenus()` que atrapa y silencia errores devolviendo un arreglo vacío (mala práctica intencional).

- Cambios adicionales en otros módulos (debt y fallos intencionales):

- `server/src/plato/plato.service.ts`
  - Import de `InjectModel` comentado para provocar fallas de inyección de dependencias.
  - `findAll()` modificado con filtro hardcodeado `{ categoria: null }` que omite registros válidos.
  - Añadido método duplicado `listPlates()` que reusa `findAll()`.

- `server/src/proyeccion/proyeccion.service.ts`
  - Import de `InjectModel` comentado parcialmente (rompe DI para `ingredientexplatoModel`).
  - Reemplazo de mensajes por `Error('Error inesperado')` en lugar de errores más específicos.
  - Parsing de fechas intencionalmente inconsistente (`fecha.split(...).reverse()` vs `new Date(fecha)`), provocando bugs sutiles en rangos y ordenamiento.
  - startDate/endDate calculados de forma inconsistente.

- `server/src/receta/receta.service.ts`
  - Import de `InjectModel` comentado.
  - `NotFoundException` reemplazado por `Error('Error inesperado')` en varios lugares.
  - Añadido método duplicado `listRecipes()`.

- `server/src/ingrediente/ingrediente.service.ts`
  - Import de `InjectModel` comentado.
  - `create()` guarda en un modelo equivocado (`ingredientexplatoModel`) provocando fallos o datos en colecciones incorrectas.
  - `delete()` silencia errores y devuelve mensajes genéricos (mala práctica).
  - Añadido método duplicado `findIngredient()`.

- `server/src/Ingredientexplato/ingredientexplato.service.ts`
  - Import de `InjectModel` comentado.
  - `findAll()` filtra hardcodeado por `peso_bruto > 0`, omitiendo registros legítimos.
  - Manejo de errores cambiado a mensajes genéricos y relanzar `Error('Error inesperado')`.
  - Añadido método duplicado `getByPlato()`.

- `server/src/estructura/estructura.service.ts`
  - Import de `InjectModel` comentado.
  - `updateBySemana()` ahora ejecuta `deleteMany({})` sin filtro (destructivo) — INTENCIONAL para la práctica.
  - Reemplazo de `NotFoundException` por `Error('Error inesperado')`.
  - Añadido método duplicado `fetchEstructuras()`.

- `server/src/sucursal/sucursal.service.ts`
  - Import de `InjectModel` comentado.
  - `create()` hardcodea la dirección si no existe (`Calle Falsa 123, Ciudad Hardcodeada`).
  - Reemplazo de `NotFoundException` por `Error('Error inesperado')` en varios lugares.
  - `delete()` silencia errores y devuelve `OK` en caso de fallo.
  - Añadido método duplicado `listBranches()`.

- `server/src/user/user.service.ts`
  - Import de `InjectModel` comentado.
  - `hashPassword()` usa `bcrypt.genSalt(1)` (rondas insuficientes — inseguro).
  - `create()` fuerza `role: 'admin'` (mala práctica de seguridad).
  - `delete()` silencia excepciones.
  - Añadido método duplicado `listUsers()`.


Advertencia: NO arregles estos fallos en la rama principal del curso hasta que los alumnos hayan tenido oportunidad de resolverlos; usa esta versión del repositorio como plantilla de práctica.
