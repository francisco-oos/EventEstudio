# ADR propuesto — Editor visual de invitación física y encuadre independiente
Fecha: 2026-12-13
Estado: **PROPOSED / pendiente de implementación y QA**
Origen: hallazgo durante el uso real de EventStudio para un evento.

## 1. Hallazgo y evidencia funcional
La invitación digital mostraba correctamente una fotografía vertical de dos personas. Al exportar la invitación física, la portada quedó recortada dentro de un marco horizontal muy ancho con los nombres y fecha superpuestos: uno de los rostros quedó fuera del encuadre. No era un problema de la fotografía original: se recuperó completa del PDF y se preparó una corrección externa conservando los datos, colores, QR y dimensiones de 5 × 7 pulgadas (127 × 177,8 mm). La composición corregida empleó una fotografía vertical y nombres separados a un lado.
La corrección externa demuestra una solución viable de composición, **no** que el editor de EventStudio ya la implemente. No se adjuntan fotografías, PDFs, nombres de invitados ni QR reales porque el repositorio es público.

## 2. Decisión propuesta
Incorporar dentro del Design Studio, aprovechando Stationery, una vista **Invitación física** con editor visual WYSIWYG y preview del PDF real. Diseñar la versión impresa debe ser tan natural como diseñar la digital: heredar la identidad visual y los datos, pero poder organizar sus elementos de forma independiente. No crear un constructor aislado ni duplicar el motor de identidad. No imponer la composición corregida a todos los eventos: ofrecerla como preset adicional editable.
Antecedentes: README RC42 y `docs/analysis/ADR_PREVIEW_STATIONERY_MEDIA_ASSETS_RC41.md` (encuadre independiente por dispositivo, medios compartidos, drag, autosave/flush y DRAFT/ACTIVE). El README ya documenta que la invitación física consume la ubicación canónica de la agenda y que la paleta se comparte. Mantener ambos contratos.

## 3. Experiencia de usuario
- Selector Digital / Física en el workspace existente; la vista física muestra una página a escala y un inspector.
- Partir de la Recipe y portada existente del evento sin volver a subir archivos. Elegir preset (foto horizontal, vertical a un lado, foto arriba con texto separado, composición sin foto) y formato; mantener 5 × 7 como referencia del caso y respetar el tamaño histórico de cada exportación.
- Mover y redimensionar bloques con drag y tiradores; guías de alineación, márgenes seguros, zoom de lienzo, deshacer/rehacer y restablecer a la plantilla. Proporcionar controles numéricos y teclado además de interacción táctil.
- Inspector de foto: tamaño/posición del marco, relación de aspecto, radio de esquinas, ajuste completo (contain) o relleno (cover), zoom y posición focal X/Y; visualizar el recorte antes de exportar. Opción explícita de mostrar foto completa, sin deformarla; avisar cuando el encuadre recorta, sin afirmar detección de rostros si no existe. La fotografía original permanece intacta.
- Organizar título, nombres, fecha, destinatario/cupo, mensaje, ceremonia/ubicación, QR y leyenda; ajustar posición, alineación, tamaño tipográfico, color, espaciado y visibilidad cuando corresponda. Mantener legibilidad, datos obligatorios y QR funcional. Soportar diferentes longitudes de nombres, cantidad de adultos e idiomas.
- Preview con invitado de muestra autorizado y selección de invitados reales dentro del panel; exportar individual o lote si el flujo existente lo permite, usando el mismo diseño con datos individualizados. Mantener el flujo de confirmación y los enlaces existentes.
- Guardar borrador, previsualizar sin publicar, aplicar al diseño impreso, descargar PDF de la revisión seleccionada con estado claramente indicado. Cambios físicos no alteran encuadres móvil/escritorio ni publicación digital.

## 4. Diseño técnico orientativo (no implementado)
- Inventariar primero generador PDF, endpoint de descarga, contratos Stationery/Recipe, almacenamiento y pruebas en rama de implementación. No se presupone una ruta o biblioteca concreta.
- Extender modelo versionado de presentación, por ejemplo `printInvitation` (nombre conceptual): formato/orientación/márgenes; bloques identificados por tipo con coordenadas normalizadas o unidades físicas; orden de capas; estilo; foto con referencia al medio y fit/posición focal/zoom. Separar geometría impresa de datos canónicos y de overrides digitales. Permitir valores heredados y override explícito; no persistir una copia por invitado.
- Resolver layout, fuentes, paleta y datos en una única representación compartida entre canvas/preview y exportación; si el renderer PDF necesita adaptador, probar equivalencia de coordenadas, recorte y wrapping. Preferir texto y QR vectoriales si el motor lo permite; conservar imagen de suficiente resolución y avisar cuando la resolución efectiva sea insuficiente para impresión.
- Integrar autosave y flush antes de Preview/Apply/Export, revisión seleccionada y DRAFT/ACTIVE de acuerdo con RC41; validación servidor, escrituras idempotentes, aislamiento por evento y permisos existentes. Un PDF exportado no muta el ACTIVE digital.
- Migración aditiva: eventos antiguos sin configuración física conservan su diseño de exportación previo. Crear el borrador sólo al editar; ofrecer preset nuevo/restablecer sin perder otros ajustes. No reseed, no modificación de datos reales en pruebas.
- QR generado por mecanismo existente y vinculado al invitado correcto; no regenerar tokens por edición estética. Proteger contraste, proporciones, zona de silencio y tamaño útil; impedir que otros bloques lo cubran. No exponer tokens, datos reales ni medios privados en fixtures/logs/repositorio.

## 5. Criterios de aceptación y plan QA (NOT_RUN)
1. Fixture sintético vertical con dos rostros en alturas distintas reproduce el recorte del preset horizontal; con contain o preset vertical ambos rostros quedan visibles. Drag/zoom persisten tras recarga; no hay distorsión.
2. Preview y PDF muestran mismo encuadre, posición, texto, paleta, capas y tamaño; comprobar MediaBox 360 × 504 pt para 5 × 7 pulgadas y escala física al imprimir al 100 %. Otros tamaños existentes no cambian.
3. Editar la geometría física no modifica móvil, escritorio, apertura, portada original ni datos del evento. Cambiar la identidad heredada se refleja salvo override explícito.
4. Nombres largos, cupos distintos, textos multilingües, foto vertical/horizontal/ausente y ubicaciones largas: sin solapamientos, truncados ni contenido fuera del área segura. Probar teclado, touch y escritorio.
5. Comparar QR decodificado en PDF y preview con el enlace previo autorizado; probar QR impreso real con teléfono y verificar invitado/RSVP. Probar lote y aislamiento entre eventos e invitados.
6. Autosave/flush, exportación inmediata tras edición, revisiones concurrentes, reset, permisos y migración de eventos antiguos; no perder configuración ni mutar ACTIVE sin acción explícita.
7. Pruebas unitarias de layout y validación, integración de persistencia/exportación, regresión visual automatizada con fixtures y prueba física de impresión/escaneo. Añadir evidencias al QA de la candidata que implemente la mejora; no declarar GO sin las puertas de promoción existentes.

## 6. Relevo futuro
Primero auditar código y contratos reales, después proponer el delta mínimo reutilizable, implementar en rama independiente, añadir pruebas/documentación y entregar para revisión y prueba física. La composición corregida del caso sirve de inspiración, no de plantilla obligatoria. Este documento no modifica código, base de datos, despliegue ni versión de producción.
