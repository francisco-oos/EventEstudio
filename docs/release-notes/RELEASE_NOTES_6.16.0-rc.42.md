# EventStudio 6.16.0-rc.42 — Carta Marfil Editorial

**Fecha:** 9 de septiembre de 2026  
**Base:** EventStudio 6.16.0-rc.41 Production Candidate Final.

## Objetivo

RC42 integra como capacidad nativa el lenguaje visual estudiado en la invitación de referencia entregada por el propietario, sin copiar sus datos, URLs, música, fotografías ni su implementación monolítica. La integración conserva la separación `Datos del evento / Recipe / Assets / Presentation Engines / Servicios / Negocio` definida desde RC32.

## Incorporado

- Nueva Recipe `ivory-editorial-letter` / **Carta Marfil Editorial**.
- Nueva apertura `ivory-side-fold` / **Pliegue lateral marfil**, montada sobre el DOM estándar de aperturas.
- El cierre de la apertura reutiliza `EventStudioWaxSeal`; no se distribuye el SVG de lacre de la referencia.
- Nueva Photo Presentation `ivory-paper-mat` para fotografías tipo passe-partout/papel editorial.
- Nueva textura `ivory-fiber` y catálogo declarativo `config/design/surface_textures.json`.
- Dos Assets SVG originales de EventStudio: divisor y esquina editorial marfil.
- Nuevo dato multimedia de evento `media.footerImage` con carga, reemplazo, eliminación, salud de referencia, cuota y proyección pública segura.
- Nuevo tratamiento Recipe `design.footerMedia`: activación, cover/contain, encuadre móvil/escritorio, altura, overlay y modo de contenido.
- Controles equivalentes en Administración y Design Studio.
- Limpieza del layout editorial al cambiar de Recipe, evitando clases residuales.

## Límites deliberados

No se importaron de la plantilla de referencia:

- nombres de pareja, fechas, sedes, textos, hashtag o registros;
- URLs `lovestorymx.com`, música, fotografías o logos;
- código SVG del lacre de origen;
- HTML/CSS/JS monolítico de la referencia.

La Recipe guarda decisiones visuales. Las fotografías siguen perteneciendo al evento.

## Claude / colaboración

El paquete RC41 incluía `.claude/launch.json`, una configuración local para iniciar EventStudio desde ese entorno. RC42 elimina `.claude/` del paquete porque no forma parte del runtime ni de la arquitectura del producto.

El ZIP recibido no contiene `.git`; por tanto, el listado de Contributors de un repositorio remoto no está almacenado en este paquete y no puede alterarse desde el ZIP sin el historial Git. Las menciones históricas en ADR/QA se conservan cuando describen herramientas realmente utilizadas en pruebas o laboratorios.

## QA específico

Nueva regresión: `tests/rc42-ivory-editorial.js`.

La suite valida registro de apertura/Recipe/presentación/assets/textura, separación de datos, ausencia de URLs de la referencia, endpoint de pie de página, renderer público, limpieza del layout y ausencia de `.claude/`.
