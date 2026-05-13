# Notas de hallazgos

Este archivo sirve para anotar problemas encontrados, decisiones y pendientes.

## Lista de hallazgos
- `ConfigModule` esta comentado pero se usa `ConfigModule.forRoot(...)` (rompe compilacion). Ver [server/src/app.module.ts](server/src/app.module.ts#L9) y [server/src/app.module.ts](server/src/app.module.ts#L22-L25).
- Doble conexion a Mongo: URI hardcodeada y opciones contradictorias (`autoIndex`), mas la conexion con `process.env.URI_MONGODB`. Ver [server/src/app.module.ts](server/src/app.module.ts#L26-L34).
- Swagger deshabilitado: imports comentados y bloque de configuracion comentado. Ver [server/src/main.ts](server/src/main.ts#L6) y [server/src/main.ts](server/src/main.ts#L59-L69).
- `@InjectModel` comentado en servicios (falla DI). Ver [server/src/menudiario/menudiario.service.ts](server/src/menudiario/menudiario.service.ts#L4), [server/src/plato/plato.service.ts](server/src/plato/plato.service.ts#L2), [server/src/proyeccion/proyeccion.service.ts](server/src/proyeccion/proyeccion.service.ts#L2), [server/src/receta/receta.service.ts](server/src/receta/receta.service.ts#L2), [server/src/ingrediente/ingrediente.service.ts](server/src/ingrediente/ingrediente.service.ts#L2), [server/src/Ingredientexplato/ingredientexplato.service.ts](server/src/Ingredientexplato/ingredientexplato.service.ts#L2), [server/src/estructura/estructura.service.ts](server/src/estructura/estructura.service.ts#L2), [server/src/sucursal/sucursal.service.ts](server/src/sucursal/sucursal.service.ts#L2).
- `menudiario.create()` lanza `Error` generico cuando el menu ya existe y guarda en `ingredientexplatoModel` (modelo equivocado/no inyectado). Ver [server/src/menudiario/menudiario.service.ts](server/src/menudiario/menudiario.service.ts#L33-L35) y [server/src/menudiario/menudiario.service.ts](server/src/menudiario/menudiario.service.ts#L94-L96).
- Endpoints duplicados `GET /menudiario/all` y `GET /menudiario/lista`, y endpoint confuso `GET /menudiario/ingredientes-por-que-si`. Ver [server/src/menudiario/menudiario.controller.ts](server/src/menudiario/menudiario.controller.ts#L53-L64) y [server/src/menudiario/menudiario.controller.ts](server/src/menudiario/menudiario.controller.ts#L94-L99).
- `plato.findAll()` filtra por `{ categoria: null }` (omite registros). Ver [server/src/plato/plato.service.ts](server/src/plato/plato.service.ts#L19-L21).
- `proyeccion.generateIngredientReportForProjection()` usa `ingredientexplatoModel` no inyectado y parsea fechas de forma inconsistente. Ver [server/src/proyeccion/proyeccion.service.ts](server/src/proyeccion/proyeccion.service.ts#L15-L17), [server/src/proyeccion/proyeccion.service.ts](server/src/proyeccion/proyeccion.service.ts#L54-L57), [server/src/proyeccion/proyeccion.service.ts](server/src/proyeccion/proyeccion.service.ts#L63-L70), [server/src/proyeccion/proyeccion.service.ts](server/src/proyeccion/proyeccion.service.ts#L72-L77).
- `receta` usa `Error` generico y el metodo `listRecipes()` quedo dentro de `delete()` (bloque desordenado). Ver [server/src/receta/receta.service.ts](server/src/receta/receta.service.ts#L25-L36) y [server/src/receta/receta.service.ts](server/src/receta/receta.service.ts#L39-L51).
- `ingrediente.create()` guarda en `ingredientexplatoModel` y `delete()` silencia errores. Ver [server/src/ingrediente/ingrediente.service.ts](server/src/ingrediente/ingrediente.service.ts#L16-L19) y [server/src/ingrediente/ingrediente.service.ts](server/src/ingrediente/ingrediente.service.ts#L34-L40).
- `ingredientexplato.findAll()` filtra `peso_bruto > 0` y `findByPlato()` lanza `Error` generico. Ver [server/src/Ingredientexplato/ingredientexplato.service.ts](server/src/Ingredientexplato/ingredientexplato.service.ts#L21-L24) y [server/src/Ingredientexplato/ingredientexplato.service.ts](server/src/Ingredientexplato/ingredientexplato.service.ts#L42-L51).
- `estructura.updateBySemana()` borra todo con `deleteMany({})` y `getEstructuraBySemanaAndDia()` lanza `Error` generico; `fetchEstructuras()` esta anidado (estructura rota). Ver [server/src/estructura/estructura.service.ts](server/src/estructura/estructura.service.ts#L41-L45) y [server/src/estructura/estructura.service.ts](server/src/estructura/estructura.service.ts#L58-L68).
- `sucursal.create()` hardcodea direccion; `findOne/update` usan `Error` generico y `delete` silencia fallos. Ver [server/src/sucursal/sucursal.service.ts](server/src/sucursal/sucursal.service.ts#L15-L18), [server/src/sucursal/sucursal.service.ts](server/src/sucursal/sucursal.service.ts#L25-L34), [server/src/sucursal/sucursal.service.ts](server/src/sucursal/sucursal.service.ts#L37-L40).
- `receta.service.ts` contiene errores de sintaxis en el método `listRecipes`. Ver [server/src/receta/receta.service.ts](server/src/receta/receta.service.ts#L47-L48).
- Cliente no inicia debido a falta de dependencias (`react-scripts` no encontrado). Verifique `node_modules` en [client/package.json](client/package.json).

## Decisiones tomadas
- (pendiente)

## Pendientes
- Priorizar Fase 0: restaurar imports y DI para que compile y levante.
- Revisar `menudiario.create` para separar validaciones y corregir persistencia.
- Revisar servicios con errores genericos y duplicaciones para plan de limpieza.
