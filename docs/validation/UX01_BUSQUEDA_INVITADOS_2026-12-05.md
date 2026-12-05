# UX-01 — primera implementación (2026-12-05)

Rama de trabajo aislada, derivada de RC42 + propuesta documental. No desplegar ni fusionar automáticamente.

## Cambios
- Componente `public/search-assist.js` sin dependencias; índice normalizado por colección, sugerencias de máximo 8 grupos, incluye nombres RSVP (separadores del backend), teléfono, mesa, estado y selección por ID; detalle con teléfono enmascarado. Teclado, Enter, Escape y limpieza. Escribir no renderiza tabla; solo seleccionar/aplicar/limpiar o cambiar filtro de estado. El Enter sin opción activa aplica búsqueda textual amplia.
- Integración solo en Invitados; el catálogo y asientos conservan comportamiento actual. Filtros de estado intersectan búsqueda. Al reconstruir resultados se preservan selecciones y detalles abiertos de las filas que siguen visibles; las ocultas dejan de estar seleccionadas para no ampliar operaciones masivas silenciosamente. Delegación de acciones de filas; cabecera de selección sincronizada. Reset al cambiar evento. Guard contra respuesta tardía de invitados de otro workspace.
- No se agrega paginación/FTS ni dependencias, porque falta benchmark real. No cambia contrato API, SQLite, tokens ni permisos. El índice aprovecha datos ya disponibles.

## Evidencia y límites
- 19 casos de lógica ejecutados en V8 sobre la misma función generadora del módulo (acentos, RSVP, teléfono, filtros, selección por ID, homónimos, límites, 1200 grupos sintéticos, reinicio de índice); todos pasaron. Se añade `npm run test:ux01` con esos casos y 5 contratos de integración estática, conectado a npm test.
- Entorno local sin DNS para GitHub ni instalación de dependencias. No se ejecutó la aplicación completa ni se midió latencia real; CI del repositorio y QA móvil pendientes de comprobación. No declarar que el objetivo p95 se alcanzó. Validar teclado, toque, selección masiva, cambio de evento, refresh y filtros con navegador real.
- Resto de propuesta UX-02–04, VEN-01/02, PRINT-01 y OPS-01 pendiente. No modificar producción.

## Evidencia adicional
- Módulo exacto verificado por Git blob SHA `bb4f71191577bb627dbf4fa1cf3b01a8b9b61459`, `node --check` correcto. Harness `tests/ux01-search-browser.py` ejecutado en Chromium local: escritorio y pantalla táctil emulada PASS. Comprueba que escribir no renderiza resultados, selección por clic/toque, teclado, Escape, búsqueda explícita, limpiar y reset sin notificar. No equivale a prueba E2E del panel completo ni a dispositivo físico.
