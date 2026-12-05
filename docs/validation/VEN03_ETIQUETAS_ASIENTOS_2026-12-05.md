# VEN-03 — Etiquetas de personas y familias en plano y PDF

Fecha: 2026-12-05. En desarrollo, no desplegado.

- Selector común para plano y exportación: nombre individual (predeterminado), familia y plano limpio. Usa personKey/guestId y seatIndex; no deduplica por nombre. La vista planeada reutiliza nombres confirmados dentro de su tipo (adulto/niño); cuando no se conocen usa el descriptor de familia y plaza existente. No cambia cupos, RSVP o reservas.
- Geometría compartida calcula posiciones rotadas y etiquetas fuera de mobiliario y zonas. No solapa cajas de texto ni reduce la fuente para meter nombres largos; en el editor avisa y permite ampliar. El PDF añade una hoja de detalle por mesa cuyas etiquetas no caben; numeración, nombres/familias y líneas de referencia, con listado existente para nombres completos. La hoja de detalle es esquemática, no escala física. No implica lugar obligatorio/reservado.
- Vista general en carta horizontal; detalle adicional solo si es necesario; modo limpio conserva salida sin etiquetas. No se implementa todavía centro de impresión completo ni tarjetas. Verificar densidad, 30 plazas, nombres largos y rotación en PDF real antes de publicación. Se agregan diez contratos puros a test:ven01. El PDF real no se ha renderizado localmente; CI pendiente.
