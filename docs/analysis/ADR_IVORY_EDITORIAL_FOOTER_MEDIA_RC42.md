# ADR — Carta Marfil Editorial, pliegue lateral y media de pie · RC42

## Decisión

La invitación externa suministrada se trató únicamente como referencia de comportamiento y lenguaje visual. No se incorporó su HTML, JavaScript, audio, URLs, datos de ejemplo ni sello. La integración productiva se reconstruyó con las primitivas de EventStudio: **Recipe + Assets + Presentation Engine + Experience Catalog**.

## Apertura

`ivory-side-fold` reutiliza el controlador público de aperturas y `EventStudioWaxSeal`. Su geometría y coreografía son CSS aislado; por tanto conserva skip, replay, reducción de movimiento, música y estado de apertura sin añadir un segundo controlador. El lacre siempre se obtiene de `settings.seal`/catálogo EventStudio.

## Plantilla y fotografía

`ivory-editorial-letter` es una Recipe editable. La nueva presentación `ivory-paper-mat` expresa el montaje fotográfico tipo passe-partout. Los SVG `wedding.ivory-editorial.*` son originales de EventStudio y están registrados en `assets-manifest.json`; no contienen datos del evento.

## Pie de página fotográfico

La fotografía de cierre se modela como **dato del evento** en `settings.media.footerImage`, igual que la portada. Se carga mediante `/api/admin/media/footer`, entra en la contabilización/recuperación de almacenamiento y puede sustituirse sin modificar la Recipe. `design.footerMedia` conserva únicamente `enabled`, encuadre móvil/escritorio, ajuste, altura, overlay y modo de contenido. Así una Recipe se puede reutilizar entre eventos sin hardcodear una foto.

## Texturas

Las texturas admitidas y su traducción a Stationery se centralizaron en `config/design/surface_textures.json`. Esto elimina la tabla duplicada de IDs/material/liner del servidor y permite añadir `ivory-fiber` como dato de catálogo.

## Atribución y herramientas externas

El paquete productivo no necesita configuración de ejecución de Claude, por lo que `.claude/` se excluye del entregable. Las menciones históricas de herramientas externas en ADR/QA se conservan cuando explican decisiones o pruebas; no constituyen autoría de esta integración.
