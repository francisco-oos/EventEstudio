# UX-04 — primer incremento de visibilidad de regalos (2026-12-05)

Estado: candidato en rama aislada, no liberado. No se ha modificado el evento real.

- Configuración opt-in `gifts.experience`: acceso temprano, agradecimiento tras confirmación y tras rechazo, independientes y desactivados por defecto para eventos existentes. Normalización parcial y proyección pública de tres booleanos; configuración no modifica métodos, RSVP, Openpay ni datos bancarios.
- Acceso integrado junto al contador, sin nuevo elemento flotante. Tarjeta inline de gratitud al guardar exitosamente RSVP con estado autorizado, una vez por carga. CTA lleva a sección original, no duplica datos. Solo si la sección está visible y autorizada por recipe/features y tiene método activo; cerrar no afecta RSVP. Textos ES/EN/PT. No mostrar al producirse error de guardado; para RSVP cerrado el acceso temprano funciona si habilitado. El motor visual conserva autoridad; CSS consume variables y respeta reduced-motion.
- Copia explícita de CLABE, cuenta y concepto, con estado accesible y error que permite selección manual. CLABE normalizada, tipografía tabular y disposición vertical móvil. Sin analítica, envío de datos a terceros ni cambio de pagos.
- Alcance pendiente: estilos configurables adicionales, triggers por scroll/visitas/postevento y frecuencia persistente. No se introducen popups invasivos. Requiere revisar vista previa en todas las recetas y combinaciones de métodos.
- Pruebas: seis casos de normalización ejecutados sobre la misma función en V8; se agrega `test:ux04` para normalización/proyección y contratos estáticos. No se ejecutó el servidor real; CI, QA visual y pruebas de clipboard/RSVP real pendientes. No se afirma que se hayan medido aportaciones ni que la experiencia esté validada en producción.

Corrección del inventario: RC42 ya tiene `calendarUrl()` y `calendarLink` en la invitación. UX-03 debe revisar/mejorar ese acceso, no duplicarlo.
