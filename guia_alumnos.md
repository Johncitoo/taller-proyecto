# Guía para alumnos — Escenario Brownfield (PG-MINUTAS)

Objetivo: Auditar, refactorizar y corregir el repositorio degradado. Busquen los problemas de configuración, errores de compilación, deuda técnica y code smells.

Principios de calidad recordados:
- DRY: evita duplicación de lógica.
- SOLID: responsabilidades claras por clase/componente.
- Variables de entorno: no hardcodear credenciales en código fuente.
- Buen manejo de errores: lanzar excepciones específicas y significativas.
- Pruebas y documentación: validar comportamientos críticos.

Pistas indirectas (no son respuestas):
- Revisa cómo se inicializa la conexión a MongoDB.
- Fíjate si faltan imports o si hay referencias a símbolos no importados.
- Busca lugares donde se guarde información en la colección equivocada.
- Busca excepciones genéricas como `Error('Error inesperado')`.
- Revisa decoradores de inyección (`@InjectModel`) y si están correctamente importados.
- Verifica la configuración de Swagger y si su inicialización está comentada.
- Identifica código duplicado o endpoints con la misma funcionalidad.

Recomendación de primer pase (fases):
1) Fase 0 — Levantar el proyecto: identifica y arregla los errores de compilación que impiden correr la app.
2) Fase 1 — Refactorizar `create` de menús/minutas: este método está deliberadamente spaghetti; sepáralo en piezas, extrae validaciones y reduce responsabilidades.
3) Fase 2 — Corregir configuración e variables de entorno: quitar hardcodes y restaurar `process.env` con documentación de `.env.example`.
4) Fase 3 — Mejorar manejo de errores y logging: reemplazar mensajes genéricos por excepciones claras, añadir logs útiles.
5) Fase 4 — Añadir tests unitarios/integración para `create` y flujos críticos.

Buenas prácticas al trabajar:
- Commitea en ramas feature, no en main.
- No subir credenciales reales; usa `.env.example` con variables vacías.
- Documenta cada cambio relevante en el PR y referencia la trampa que solucionaste.

¡Buena suerte! Este escenario está pensado para provocar debates de diseño y priorización.
