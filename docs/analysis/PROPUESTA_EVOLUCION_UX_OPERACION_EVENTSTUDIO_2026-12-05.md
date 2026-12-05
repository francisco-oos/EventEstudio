# Propuesta maestra — evolución de UX, organización y operación de EventStudio

Fecha: 2026-12-05 | Estado: investigación y backlog documental; implementación NO iniciada.
Baseline auditado: 6.16.0-rc.42, main `af526e46321e4b1ec4bf02799750c7303f894180`.
Alcance: experiencia pública, gestión de invitados, diseño espacial, papelería, obsequios y operación. No constituye autorización para programar, migrar, publicar o desplegar.

## 1. Contexto, evidencia y límites

La preparación de una boda real permitió detectar fricciones que no se apreciaban completamente en las pruebas de desarrollo. El producto ya resolvió gran parte de la invitación, confirmaciones, organización por mesas, QR y álbum; la siguiente evolución debe aprovechar esa base, eliminar pasos manuales y mejorar la experiencia móvil y administrativa.

Evidencia:
- [Propuesta original de asientos y recepción del 28 de noviembre](PROPUESTA_ORGANIZACION_VISUAL_ASIENTOS_2026-11-28.md): reconstrucción manual del plano con nombres, marcas de reservas obligatorias, listado familiar y tarjetas QR. Se conserva como antecedente; este documento amplía su alcance y contrasta la implementación.
- Observaciones del anfitrión el 5 de diciembre: dificultad para identificar asientos concretos, invitados colaboradores que llegan tarde a su mesa, conveniencia de dimensiones reales del salón y mobiliario, zoom, escasa visibilidad de regalos, lentitud al escribir en la búsqueda de invitados.
- Grabación móvil de aproximadamente 43 s de una invitación real: apertura y transición (0–6 s), tarjeta personalizada (8–12 s), historia/contador/programa (12–16 s), recintos (16–18 s), galería y ampliación (18–26 s), vestimenta y cierre RSVP (28–30 s), obsequios y transferencia (30–38 s), espacios y cierre (34–42 s). Los tiempos son orientativos; la causa de las separaciones visuales requiere reproducción y medición.
- [Celentie](https://celentie.com/es), referencia de experiencia guiada y asignación gráfica por silla. Se consideraron su página pública y una captura aportada por el anfitrión. No se ha verificado su editor autenticado ni escala física, ni se presupone paridad completa.
- Inspección estática del código y documentación RC42 en GitHub. No se ejecutaron benchmarks, pruebas físicas ni regresiones en esta revisión. No se verificó la equivalencia exacta del despliegue Railway con main. No se deducen tasas de transferencia a partir de la visibilidad de la sección.

Privacidad: no incorporar grabaciones, capturas privadas, nombres reales de invitados, tokens de invitación, enlaces individuales, números de cuenta/CLABE, teléfonos ni datos del evento real a Git. Usar fixtures ficticios.

## 2. Decisiones de producto y principios

1. Ampliar el sistema existente; no crear aplicaciones paralelas, duplicar datos ni reescribir toda la plataforma por defecto.
2. Separar RSVP (intención de asistir), asignación a mesa, posición sugerida, reserva obligatoria y llegada efectiva.
3. Permitir reserva mixta: solo algunas sillas deben respetarse; los demás invitados de esa mesa pueden elegir las restantes. Es particularmente útil para colaboradores que se sientan después de atender otras tareas.
4. Generar tarjetas físicas automáticamente para lugares reservados. El QR de fotografía, cuando se incluya, es el QR original de la mesa, no uno nuevo por invitado. El QR es opcional y el modo familiar debe identificar cuántos lugares se reservan.
5. En el buscador administrativo de invitados, escribir actualiza sugerencias ligeras; seleccionar una sugerencia o confirmar explícitamente la búsqueda aplica el filtro. No reconstruir el listado en cada pulsación.
6. El visor de fotos de la invitación NO tendrá botón de descarga. No implementar bloqueos de pulsación prolongada, capturas, DRM ni mecanismos adicionales de protección: no se solicitó impedir el guardado por medios del navegador. Mantener separado el álbum colaborativo y sus permisos.
7. Presentar los obsequios de manera elegante, opcional y no invasiva, incluso después de confirmar o rechazar asistencia. Nunca condicionar la confirmación a una aportación ni utilizar culpa, presión o montos obligatorios.
8. Una identidad visual compartida mediante Assets + Components + Recipes y el sistema de color vigente. El motor de presentación no es propietario de los datos del evento ni de los servicios contratados.
9. Reutilizar patrones y componentes; conservar permisos, aislamiento multievento, accesibilidad, rendimiento móvil y compatibilidad con datos anteriores.
10. Los nombres Venue Studio, Gift Experience, Event Planner y Search son nombres de trabajo, no decisiones de empaquetado o arquitectura. Los objetivos numéricos, fases y extensiones que siguen son propuestas a validar antes de implementación.

## 3. Inventario técnico de la base RC42

| Superficie | Hallazgo verificado en código/documentación | Brecha |
|---|---|---|
| Invitados | `public/admin.js`: `ensureGuestsLoaded` (207–216), `renderGuests` (1366–1418), `guestSearch.oninput` (1880). Carga diferida por evento. | Cada letra filtra y reconstruye filas y controles; no busca nombres de acompañantes. |
| API invitados | `src/server.js` 5964–5981: consulta todos los invitados del evento, unión con RSVP, genera enlaces; entrega `attendee_names`. `src/db.js` índices por evento/estado y evento/mesa. | No hay paginación en esa ruta; no hace falta introducirla sin medir. |
| Búsqueda existente | `public/admin.js` 1257–1262: `themeSearchText`, sugerencias (máx. 8), normalización de acentos, navegación teclado, render diferido 90 ms. `public/design-lab.js` 64–65: sugerencias (máx. 7), paginación y serial para ignorar respuestas antiguas. | Son patrones aprovechables, no un componente compartido ni filtro solo al seleccionar. |
| Plano | `public/admin.html` 716–766; `public/admin.js` 1905–2132: mesas/áreas, arrastre, porcentajes, capacidades, orden, vistas planeado/confirmado, avisos de cruce y guardado explícito. | Falta calibración métrica, pan/zoom, selección real de silla, geometría de circulación. |
| Asientos | `src/db.js` 277–327: `event_tables`, `event_floor_zones`, `seating_assignments` con unicidad persona/posición. `src/server.js` 6330–6362 acepta `seatIndex` o elige siguiente disponible. | UI envía mesa sin asiento explícito; no hay modalidad de reserva. El dibujo usa contador de ocupados, no índice real, y limita puntos a 16 aunque capacidad admite 30. |
| Colisiones | `overlapPairs()` usa cajas delimitadoras en porcentajes, sin cálculo geométrico de rotación o sillas. | Advertencias físicas aproximadas, no certificación de seguridad o accesibilidad. |
| Exportación | `src/server.js` 1978–2105 y 6227–6238: plano PDF carta horizontal y listado por mesa; puntos por ocupación, familias resumidas. | No representa nombres por silla ni reserva/sugerencia; falta modo compacto por familia y formato seleccionable. |
| Galería pública | `public/app.js` 1041–1062: estilos animados, carga diferida, decodificación asíncrona, límite de nodos en estilos de profundidad, visor básico; 1224–1230: gesto en galería principal, flechas y cierre en visor. | Gestos de ampliación, navegación y foco del visor pendientes. |
| Invitación | `public/index.html` secciones de recintos, programa, galería, vestimenta, RSVP, música, regalos y cierre; `public/app.js` maneja RSVP y actualización de estado. | Falta navegación contextual y experiencia posterior a RSVP/cierre. |
| Obsequios | `public/app.js` 893–998: métodos independientes y `renderGiftBankDetails` genera texto; 1299–1350 aprox.: guardado RSVP muestra resultado y resumen. | No hay acciones específicas de copia bancaria ni tarjeta contextual de agradecimiento conectada a guardado exitoso. |
| Panel | `public/admin.html` y `public/admin.js`: resumen, indicadores, vistas por servicio, selección de invitados, roles. | Falta orientación por etapas, tareas operativas y cohesión de vistas. |
| Papelería | Stationery Studio, QR e impresión y motor PDF existentes. | Reservas individuales y flujo de impresión/reimpresión no implementados. |
| Comunicación | `src/messaging.js` y panel: modo manual, simulación y WhatsApp Cloud con requisitos; invitación, recordatorio, confirmación. | No asumir envío real configurado; no desarrollar un proveedor nuevo sin necesidad. |

Referencias de arquitectura: [RC17 rendimiento](PERFORMANCE_RC17.md), [RC13 RSVP y seating](RSVP_SEATING_RC13.md), [laboratorio Konva RC15](../labs/KONVA_SEATING_LAB_RC15.md), [regalos RC24](ADR_GIFTS_OPTIONAL_BANK_OPENPAY_RC24.md), [regalos RC25](ADR_GIFTS_MULTI_METHOD_PERSUASION_RC25.md), [motor de papelería RC27](ADR_STATIONERY_ENGINE_RC27.md), [sincronización papelería RC30](ADR_STATIONERY_DELIVERY_SYNC_RC30.md), [motor visual RC32](ADR_DESIGN_ENGINE_ASSETS_COMPONENTS_RECIPES_RC32.md), [paridad RC39](ADR_DESIGN_PARITY_DATA_AUTOSAVE_RC39.md), [RC42](ADR_IVORY_EDITORIAL_FOOTER_MEDIA_RC42.md).
Las líneas son orientativas y corresponden al commit de referencia; verificar de nuevo antes de implementar.

## 4. UX-01 — buscador de invitados y rendimiento del panel

### Problema
El anfitrión percibe lentitud al escribir. El código conecta directamente `oninput` con `renderGuests()`, que filtra la colección, construye HTML de escritorio y móvil, vuelve a asociar eventos a botones y casillas, actualiza seguimiento/contadores y llama a `enhanceResponsiveTables`. La reconstrucción también puede perder selección de casillas. No se ha medido qué operación domina el coste.

### Propuesta
- Separar estado de texto provisional, sugerencias, selección/filtro aplicado, filtros de estado y selección masiva. Mientras se escribe, mantener la tabla y sus selecciones sin cambios; si ya hay filtro aplicado, mantenerlo hasta reemplazarlo o limpiarlo explícitamente.
- Mostrar máximo inicial propuesto de 6–8 sugerencias: familia, persona registrada en RSVP, mesa y metadatos mínimos para distinguir homónimos. Buscar por familia, nombre individual, teléfono, mesa; mantener filtros de confirmación.
- Normalizar acentos, mayúsculas y espacios; combinar términos, priorizar coincidencia exacta/prefijo y luego coincidencias parciales. No identificar personas por texto, sino por IDs del evento y, cuando proceda, `personKey`. Seleccionar una persona muestra su grupo/invitación correspondiente y resalta el miembro si hay vista detallada.
- Selección por clic/toque/teclado; flechas, Enter, Escape, etiquetas accesibles y mensajes de cero resultados. Enter aplica la sugerencia activa o búsqueda explícita; limpiar restablece el conjunto. No obligar a elegir un resultado si se busca por término amplio.
- Reutilizar normalización, sugerencias y control de solicitudes del catálogo; extraer un componente con adaptadores por módulo (invitados, asientos, recepción, diseños, usuarios, catálogo). Configurar modo ligero inmediato o selección explícita según necesidad; no cambiar automáticamente otros flujos existentes.
- Empezar con índice local de datos ya cargados (incluyendo `attendee_names` interpretado según su formato real), invalidado al editar, importar, confirmar o cambiar de evento. No inventar nombres de acompañantes sin identificar. Evitar normalizar repetidamente todo el conjunto en cada pulsación.
- Delegar eventos en contenedor y renderizar solo resultados cambiados; preservar selección por ID, expansión de filas y filtros independientes. Definir explícitamente alcance de selección masiva (visibles o todas las coincidencias) para WhatsApp y borrado; no ampliar operaciones silenciosamente.
- Evaluar paginación/virtualización y una API de sugerencias con proyección mínima solo si mediciones de eventos grandes lo justifican. Si se usa API, debounce corto configurable, cancelación/serial, límites, permisos y aislamiento por evento; evitar filtrar en SQL con concatenación insegura. No transmitir datos privados en sugerencias sin necesidad.
- No añadir dependencias externas ni reescribir a otro framework exclusivamente para esta mejora.

### Aceptación y medición
Fixtures de 60, 300 y 1200 invitados/familias según escenario, con nombres largos, acentos, homónimos, grupos, cancelaciones, acompañantes sin nombre y varios eventos. Medir tiempo de sugerencia, pulsación-a-pintado, tareas largas, nodos DOM, memoria, requests y tiempo de filtro aplicado en escritorio y móvil de gama media/baja. Baseline y candidato con mismos fixtures/dispositivo. Objetivo provisional: sugerencias p95 <= 100 ms en condiciones de prueba y ninguna reconstrucción de la tabla por pulsación; ajustar tras medir, no declarar cumplimiento hoy. Probar selección, limpieza, Enter, Escape, actualización de datos, cambio de evento, filtros combinados, selección masiva y ausencia de filtraciones entre eventos.

## 5. UX-02 — visor multimedia público

- Conservar estilos de galería existentes y mejorar el visor independiente: imagen completa sin recorte por defecto, fondo discreto, área útil máxima con safe-area, cierre accesible, contador y miniaturas opcionales; flechas y teclado además de gestos.
- Swipe horizontal al tamaño normal, pinch y doble toque para zoom, desplazamiento de imagen ampliada, cierre por gesto vertical cuando no compita con pan/zoom; evitar aperturas accidentales y conflictos con scroll. Escape/cierre y botón Atrás deben comportarse de forma predecible; restaurar foco, scroll y fotografía seleccionada. Separar índice del visor de la galería o sincronizar explícitamente al cerrar.
- Ocultar o reubicar controles flotantes durante el visor sin alterar reproducción musical. Respetar reduced-motion, accesibilidad, tamaños táctiles y orientación.
- Mantener lazy loading y decoding async; estudiar miniaturas/variantes de tamaño y precarga acotada de anterior/siguiente; gestionar caché y errores, no decodificar todas las imágenes a máxima resolución. Evaluar formatos y pipeline actual antes de generar derivados; preservar originales y calidad.
- Exclusión explícita: ningún botón de descarga ni mecanismo adicional para bloquear guardado/capturas. No cambiar permisos del álbum colaborativo ni añadir botón de compartir fotografía individual por defecto.

QA: galería de 0, 1, 8 y muchas imágenes; verticales/horizontales, lentas/rotas, swipe y pinch, cerrar y volver al punto exacto, orientación, teclado, música, red limitada y memoria. Medir transferencia inicial, tiempo hasta imagen visible y fluidez; no declarar rendimiento mejorado sin mediciones.

## 6. UX-03 — invitación fluida, navegación y ciclo de vida

Hallazgos: secciones muy separadas en el video, controles flotantes sobre contenido, fecha con apariencia ISO, recintos repetidos y cierre de RSVP reducido a aviso. La causa exacta de los huecos, solapamientos y tiempos de animación debe reproducirse.

- Auditar CSS, alturas mínimas, márgenes, animación, observadores y contenedores; corregir por componente, no con overrides específicos de una boda. Ajustar decoración a contenido, preservar fondos, aperturas, música, contrastes y fidelidad preview/público. Evitar ocultar contenido por animaciones al hacer scroll rápido; respetar reduced-motion.
- Menú discreto y adaptable a módulos habilitados: programa, cómo llegar, mesa/lugar (solo del grupo autorizado), galería, vestimenta, RSVP y obsequios. Evitar superposición con música; acceso a teclado/lector de pantalla y navegación táctil.
- Agrupar actividades en mismo recinto por identidad/ubicación verificadas, conservando horarios y notas diferentes; si son distintos, mantener tarjetas separadas. Formatear fecha/hora localizada con zona horaria del evento y añadir calendario (p. ej. ICS generado con datos del evento), sin depender de un proveedor externo.
- Visitas repetidas: permitir omitir apertura animada según preferencia/configuración; no eliminar su valor en primera visita ni asumir identidad entre dispositivos.
- Etapas configurables: invitación (historia y RSVP), preparación final (respuesta, mesa, horarios, obsequios), día del evento (ubicación, asiento, programa, álbum si habilitado), posterior (agradecimientos y recuerdos). Mantener el mismo enlace autorizado. No confundir cierre RSVP con cancelación, no reabrir respuesta cerrada ni publicar datos de otros invitados.
- El host controla la experiencia y el motor de diseño sigue siendo autoridad de la presentación. Fechas de transición y visibilidad se resuelven por estado y zona del evento, no por fecha hardcodeada.

QA: primer acceso y regreso, RSVP abierto/cerrado, confirmados/rechazados/pendientes, sin token o token inválido, módulos desactivados, diferentes zonas horarias, dos recintos vs mismo recinto, calendario, múltiples recipes y aperturas, tamaños 320–1440 px, teclado y movimiento reducido. Verificar no perder scroll ni provocar CLS/solapes.

## 7. UX-04 — visibilidad de obsequios y agradecimientos

Problema: el anfitrión notó que la transferencia ubicada casi al final de la invitación pudo pasar inadvertida. En el video aparece aproximadamente después de 30 s de navegación y la CLABE se corta visualmente. No hay evidencia de cuántos invitados vieron la sección o de su intención de aportar.

- Conservar `gifts.methods`, `gifts.bank`, proyección pública mínima, mensajes del anfitrión y dedicatorias del invitado independientes, Openpay y el resto de métodos actuales. Reutilizar renderizado de datos; nunca duplicar cuentas ni lógica de pago.
- Tarjeta contextual con identidad efectiva del evento, animación elegante (tarjeta/sobre/despliegue integrado según diseño), mensaje de gratitud diferente para confirmación y rechazo. Abrir solo después de respuesta RSVP guardada con éxito; no por cambiar el selector ni si falla red/validación. Cierre fácil y opción de consultar obsequios; respuesta se guarda independientemente del regalo.
- Presentación configurable durante recorrido, después de RSVP positivo/negativo, visitas posteriores o después del evento; acceso discreto a sección de regalos. Control de frecuencia por sesión/estado, sin interrumpir formularios ni fotos, sin repetir al actualizar una respuesta salvo política explícita. Para RSVP cerrado, ofrecer acceso a regalos sin reabrir confirmación.
- Mostrar solo métodos activos y válidos; si todos están deshabilitados, no mostrar tarjeta de regalo ni icono. No exponer datos bancarios desactivados en API/DOM. Mantener Openpay opcional, no alterar tokenización ni incluir cobros automáticos.
- Mejorar presentación de banco, titular, CLABE, cuenta y concepto; formato legible sin dígito aislado, botones de copia por campo con valor exacto sin separadores indebidos, feedback accesible y alternativa manual si clipboard falla. No enviar datos bancarios a telemetría.
- Analítica propuesta, no requisito para primera entrega: impresiones reales de sección, apertura y copia, agregadas por evento, minimizando datos y respetando configuración/consentimiento aplicable. Diferenciar visitas de usuarios únicos y eventos repetidos; copiar CLABE no equivale a transferencia. No atribuir aportaciones externas sin conciliación legítima.

QA: todos los métodos solos, combinados y ninguno; RSVP exitoso, rechazo, cerrado, cambio, error, recarga, visita repetida; contenido personalizado/largo, 18 dígitos copiados exactamente, ausencia de secretos y datos desactivados, navegación, frecuencia, teclado y animación. Regresiones RC24/25 y Openpay sin realizar pagos reales.

## 8. VEN-01 — salón a escala y editor espacial

- Mantener eventos legacy en modo proporcional. Introducir modo métrico calibrado por evento: largo/ancho, unidad, origen, orientación y perímetro rectangular inicialmente; considerar polígonos/zonas irregulares, columnas y obstáculos como extensión. Guardar medidas en unidad canónica (p. ej. mm enteros, decisión pendiente), convertir a viewport sin deformar ejes.
- Configurar diámetro de mesa redonda, ancho/largo rectangular/cuadrada, capacidad, tamaño de silla y separación; plantillas de mobiliario duplicables, áreas para escenario/pista/pasillos/entrada/sanitarios/bar/decoración, pastel, regalos y firmas. No contar elementos no destinados a sentar personas como plazas.
- Pan/zoom (rueda, botones, pinch), ajuste a pantalla, pantalla completa, cuadrícula métrica, snap opcional, reglas, distancias, rotación, resize con restricciones, duplicar, alinear, deshacer/rehacer y capas. Mantener texto legible con zoom y selección táctil/teclado.
- Geometría real de colisiones: círculos, rectángulos rotados, perímetro/obstáculos, huella de sillas y espacios de circulación. Definir tolerancias y distancias configurables; distinguir advertencias y errores. No afirmar cumplimiento de normas de evacuación/accesibilidad solo por la herramienta.
- Migración aditiva: conservar coordenadas porcentuales originales; si faltan medidas reales, pedir calibración explícita, mostrar preview de conversión y no inventar metros. Conservar posiciones, capacidad, IDs, rotaciones, áreas y QR. No deformar mesas redondas por aspect ratio.
- Comparar renderer HTML actual con [PoC Konva](../labs/konva-seating/README.md) mediante 25/50/80 mesas (100 como prueba experimental, considerando límite actual de 80), diferentes densidades y 30 sillas por mesa, gestos y exportaciones. Evaluar rendimiento, memoria, licencia, accesibilidad, mantenimiento y tamaño del bundle; no comprometer biblioteca hasta pasar pruebas. Modelo y exportación independientes del renderer.
- Versiones del plano, plantillas de recintos, inventario de mesas/sillas/manteles y capas para proveedores como extensiones posteriores.

QA: geometría métrica 12 x 8 m ficticia, mesa circular de diámetro conocido, rotación, ajuste/zoom sin cambiar datos, edición y recarga, exportación conservando aspecto, cruces/obstáculos y sillas, tamaños pequeños/grandes, restauración de plano anterior, simulación legacy y límites. Verificar precisión con tolerancia acordada y documentada antes de probar.

## 9. VEN-02 — asignación visual y reservas

- Extender `seating_assignments`, no sustituir IDs ni perder datos. El backend ya acepta `seatIndex`; renderizar cada posición real y relacionar invitado con `guestId/personKey` en lugar de contar primeros N puntos. Eliminar límite gráfico arbitrario de 16 sin penalizar legibilidad.
- Modelar mesa asignada sin silla obligatoria, silla sugerida y silla reservada. Distinguir posición interna inferida históricamente de una reserva aprobada; no promover automáticamente el índice antiguo a reserva. Diseñar transición del esquema y persistencia de asignación a mesa sin posición, dado que `seat_index` hoy es obligatorio.
- Modalidades por mesa/evento: libre, mesa asignada, mixta, todas reservadas; selección individual o múltiple; arrastrar, tocar para seleccionar origen/destino, teclado, mover familias conservando identidad, intercambio transaccional, confirmar conflictos. Sugerencia no bloquea una silla reservada.
- Nombre corto/identificador visual, nombre completo y grupo en inspector, azul para reservas con icono/etiqueta y leyenda; otros estados sin depender exclusivamente del color. Mostrar vacíos, nombres, cabeceras, laterales y distribución asimétrica; separar color/estado de RSVP de estado físico de reserva.
- Búsqueda compartida UX-01, filtros confirmados/todos, pendientes, sin mesa, sin silla, reservas, sugeridos. Contadores coherentes de capacidad, ocupación y reservas sin doble conteo. Permitir motivos privados de reserva solo si aportan utilidad, nunca impresos por defecto.
- Mantener regla RC13 de liberación manual: avisar declinaciones o pendientes fuera de fecha, no reemplazar ni liberar reservas automáticamente. Auditar `syncGuestSeatingFromTable`, limpieza de asignaciones obsoletas y cambios de integrantes/capacidad para evitar reasignaciones silenciosas. Exigir resolución explícita de conflictos.
- Guardado con revisión, operaciones idempotentes, autosave visible cuando sea seguro, recuperación de errores, aislamiento y transacciones; proteger reservas en concurrencia, especialmente al mover/intercambiar. No prometer autosave que publique borradores sin intención del anfitrión.

QA: familia con varios miembros, homónimos, cambio de RSVP y nombres, reservas mixtas, posiciones vacías intermedias, 17–30 plazas, cambio de mesa/forma, eliminación y reducción de capacidad, dos sesiones concurrentes, restauración y migración, modo planeado/confirmado, coherencia visual con PDF. Simular colaborador que llega tarde: lugar identificado, reservado y tarjeta impresa; ningún invitado reasignado automáticamente.

## 10. PRINT-01 — tarjetas, listados y centro de impresión

Ampliar [propuesta del 28 de noviembre](PROPUESTA_ORGANIZACION_VISUAL_ASIENTOS_2026-11-28.md) y reutilizar Stationery Studio, resolución de identidad, PDFKit y QR de mesa existentes.
- Tarjeta por silla reservada con nombre, mesa, texto de reserva e identidad del evento; opción de número de silla, reserva familiar con cantidad y QR de fotos opcional. Sin razón privada, teléfonos ni token personal.
- Diseños minimalistas, rectangulares y plegables autosostenidos, tamaños físicos configurables, impresión carta/A4, opciones 2–3 por hoja o imposición calculada según medidas; márgenes de impresora, zonas de corte/plegado y vista previa. Validar físicamente soporte y resistencia; no asumir que un plegado de papel delgado se sostiene.
- Reutilizar QR general original de mesa con destino, contraste, zona silenciosa y tamaño físico suficientes. No regenerar credenciales ni cambiar álbum. No imprimir sugerencias salvo selección expresa.
- Selección por persona/mesa/grupo y reimpresión selectiva de cambios. Registrar revisión/fecha de exportación y, si se incluye seguimiento de impresión, distinguir «PDF generado» de «impreso» (confirmación manual); no afirmar impresión automática.
- PDF plano limpio con nombres junto a las posiciones reales y leyenda; listado mesa → familia → personas, orden estable, sin repetir apellidos ni confundir homónimos. Plano + lista en tabloide 11 x 17, opción carta/A4 con paginación cuando no quepa. Evitar texto ilegible, encabezados huérfanos, cortes de familia y duplicados. Conservar exportadores existentes.
- Plano de proveedores sin datos privados; listado operativo autorizado; exportar instantánea consistente de plano/asignaciones y de identidad efectiva, no de borrador a medias.

QA: carta/A4/tabloide, nombres largos, 2/3 por hoja, última hoja incompleta, recortes/plegado, escaneo físico de QR, cambios y reimpresión, reservas vs sugerencias, aislamiento de eventos y consistencia de conteos. No incluir datos reales en fixtures.

## 11. OPS-01 — panel, recepción y organización

- Panel guiado por etapas y estado real del evento: invitación/publicación, confirmaciones, mesa/asientos, conflictos, reservas, materiales por imprimir, QR, ubicación/programa y preparación del día. Mostrar próximas acciones útiles en vez de recorrer todos los menús; tareas no aplicables no penalizan el progreso. Distinguir evidencia automática y confirmación manual; no asignar porcentajes arbitrarios como métricas reales.
- Vistas conectadas Plano | Asientos | Listado | Recepción, búsqueda común, selección y filtros conservados, indicadores coherentes. Diseño responsive, inspector contextual y acciones agrupadas, no añadir indiscriminadamente botones a admin.html. Modularizar sin reescritura total, mantener carga bajo demanda RC17.
- Recepción: acceso de personal autorizado, solo lectura por defecto; buscar persona/familia, mesa, posición reservada/sugerida y resaltar en plano; mostrar solo datos mínimos. Llegadas opcionales como acción separada de RSVP, sin registro automático; permisos, auditoría y idempotencia. Considerar snapshot offline mínimo con expiración y revocación al reconectar; para escrituras offline diseñar conflictos y sincronización antes de activar. No almacenar lista privada de forma indiscriminada.
- Evolución futura separada: cronograma, responsables, proveedores, presupuesto, inventario, recordatorios y comunicación. Empezar con reglas deterministas, no exigir IA externa. WhatsApp oficial solo con configuración, consentimiento y plantillas aprobadas; no asumir que Railway lo tiene habilitado. Estas extensiones requieren validación de alcance y no bloquean P0.

QA: diferentes planes y perfiles, eventos sin módulos opcionales, indicadores y tareas correctas, mobile/tablet/escritorio, búsqueda, recepción sin modificar RSVP, permisos de colaborador, pérdida de red y reintentos, cambio de evento, privacidad, escalabilidad y regresiones de administración.

## 12. Fases sugeridas y trazabilidad

| Fase | IDs | Entrega candidata (no autorizada todavía) |
|---|---|---|
| P0-A | UX-01 | Medir y optimizar invitados; buscador seleccionable reutilizable. |
| P0-B | UX-02, UX-03, UX-04 | Visor y fluidez móvil, navegación, presentación de obsequios y RSVP contextual; dividir en PR pequeños. |
| P0-C | VEN-01, VEN-02 | Contrato métrico y compatibilidad, asignación individual/mixta; PoC aislado antes de sustituir renderer. |
| P0-D | PRINT-01 | Tarjetas de reserva, QR opcional, plano y listas coherentes. Depende del contrato de reservas. |
| P1 | OPS-01 | Panel guiado, recepción autorizada, refinamientos e indicadores. |
| P2 | Extensiones VEN/OPS | Recintos reutilizables, inventario, versiones avanzadas, offline, proveedores, presupuesto, IA opcional. |

P0 indica valor prioritario para el próximo ciclo, no fecha ni obligación de desplegar antes del evento. Resolver dependencias: identidad/permiso y búsqueda antes de reutilizar en recepción, modelo de reserva antes de imprimir, geometría compartida antes de exportar métrica. Dividir cambios en ramas/PR y conservar hitos funcionales revertibles. El orden exacto se acuerda al iniciar desarrollo.

## 13. Política de implementación y puertas de aceptación (todas pendientes)

- Primero releer la rama que se vaya a desarrollar, confirmar baseline, reproducir observaciones y registrar mediciones. Mantener documentación de decisiones, contratos y cambios, con criterios verificables por ID.
- Tests unitarios de búsqueda/normalización, geometría, estado RSVP/reserva, tarjetas y regalos; integración API/SQLite, concurrencia e idempotencia; E2E y matrices visuales móviles de todas las recetas/servicios afectados. Añadir fixtures anonimizados, no alterar tests para ocultar regresiones.
- Medir antes/después tiempos de carga, interacción, render, memoria, red y tamaño; registrar entorno y resultados, incluidos fallos/skips. No declarar PASS por inspección documental.
- Regresiones de invitación, edición y preview, DRAFT/ACTIVE/CATALOG, publicación, música, fotos, álbum, QR, RSVP, cortesías, WhatsApp, Openpay, permisos, planes, importación/exportación, datos y restauración. Ejecutar suites aplicables de `package.json` y gate preproducción; complementar con pruebas físicas de QR e impresión.
- Migraciones aditivas y reversibles con respaldo verificado; preservar IDs, invitados, tokens, configuraciones, archivos, pagos y evento activo. No reseed ni modificar producción para probar. Verificar snapshots, rollback y compatibilidad de base legacy.
- Cualquier despliegue requiere autorización posterior, revisión de PR y QA real con entorno de pruebas. Este documento y su PR son exclusivamente documentación.

## 14. Relevo y estado

El documento consolida las observaciones hasta el 5 de diciembre, no una especificación cerrada de endpoints ni una release. La [propuesta original de asientos](PROPUESTA_ORGANIZACION_VISUAL_ASIENTOS_2026-11-28.md) mantiene los antecedentes operativos y debe leerse junto con esta. Si difieren en orden de fases o QR obligatorio, aplicar la aclaración de este documento: QR opcional, mismo destino original cuando se use; fases solo sugeridas. No se realizaron implementaciones, pruebas funcionales ni cambios de producción. Incorporar nuevas observaciones de la recepción y postevento antes de cerrar el backlog.
