# VEN-01 / VEN-02 — Referencias de interacción visual (2026-12-05)

Complemento a [propuesta maestra UX](PROPUESTA_EVOLUCION_UX_OPERACION_EVENTSTUDIO_2026-12-05.md). Estado: investigación y especificación; no implementado. Dos videos verticales aportados por el anfitrión (34.5 s y 79.2 s) revisados por fotogramas; no se publican archivos originales, capturas, datos privados ni se copia código de terceros.

## Observación y contraste
- Video A (15–27 s): tarjetas/personas alrededor de mesas con nombre y ocupación visible; selección de invitados con buscador, selección múltiple y acción de agregar; vista general de distribución. El relato inicial de tres invitados sin lugar refuerza la necesidad de detectar confirmados sin mesa.
- Video B (5–20 s): plano en cuadrícula y editor contextual de mesa. A los 10 s se leen número/nombre, formas redonda, cuadrada, rectangular, imperial (tablones unidos) y serpentina (S), medida, agrupación, giro, capacidad cómoda y máxima, lugares numerados. Ejemplo mostrado: diámetro 1.50 m, cómodas 8, máximo 10; es un ejemplo del otro producto, NO una recomendación universal.
- Video B (25–75 s): envío, padrinos/testigos, checklist, presupuesto/pagos/aportaciones, proveedores y documentos. Son referencias de integración futura OPS-01/P2, no ampliación automática del alcance P0.
- No se verifican algoritmos, precisión física, guardado, permisos, exportadores ni comportamiento autenticado de los productos.

## UX propuesta para nuestro sistema
- Escritorio: panel de invitados pendientes, plano central y propiedades contextuales; móvil: plano con inspector inferior o vista de detalle por mesa. No imponer tres columnas a pantallas estrechas. Mantener navegación plano/asientos/listado y estado de selección.
- Buscar por persona/familia con componente UX-01 y adaptador de seatingPeople; selección múltiple y asignación en bloque transaccional. Mostrar mesa actual, estado RSVP, plazas libres y resultado antes de confirmar. No inventar nombres ni usar apellido como ID. Conservar criterios de accesibilidad, teclado, toque y drag/drop opcional.
- Mesa: número/nombre, tipo, medida real y giro. Distinguir capacidad recomendada configurable, máxima física configurada y capacidad asignable efectiva. Advertir sobrepaso de cómoda sin declarar seguridad; bloquear máximo según contrato. No deducir capacidad real solo del diámetro. Añadir cuadradas e imperiales por módulos; serpentina/polígonos como extensión después de validar modelo geométrico y exportación. No introducir tipos con render y PDF incompatibles.
- Sillas visibles y numeradas alrededor de la forma; nombres cortos, etiqueta completa en inspector, estados accesibles. Mostrar ocupación efectiva, plazas libres, sugeridas/reservadas; mantener reserva mixta. Los avatares de la referencia son opcionales; preferir iniciales o nombre sin recopilar fotos adicionales.
- Panel de resolución de alertas: confirmados sin mesa, sobrecupo, reservas con conflicto, lugar obligatorio sin tarjeta generada, familia separada (aviso, nunca bloqueo automático), geometría/obstáculos y circulación. No confundir invitado pendiente o rechazado con confirmado sin lugar, ni exigir silla individual en mesa libre. Pulsar alerta enfoca mesa/persona y permite corregir; no asignar automáticamente por conveniencia.
- PDF y tarjetas consumen la misma instantánea del modelo; QR general opcional. No duplicar estados ni identidad.

## Criterios de aceptación adicionales
1. Fixtures anonimizados con tres confirmados sin mesa, familias separadas intencionalmente, mesa mixta y plazas libres; cada alerta localiza el registro correcto y desaparece tras corrección persistida.
2. Selección de múltiples personas con disponibilidad suficiente, rechazo atómico de sobrecupo, revisión de cambios de mesa y reserva protegida en concurrencia.
3. Modo métrico y legacy sin pérdida de IDs ni coordenadas. Capacidad cómoda configurable independiente del máximo, aviso no bloqueante frente a bloqueo de máximo; valores inconsistentes se rechazan. Prueba de geometría y PDF por cada tipo soportado; tipos complejos quedan como extensión si no satisfacen contrato.
4. Desktop/tablet/móvil, teclado, zoom y pan, legibilidad con 30 plazas, retorno de foco, filtros y selección al cambiar vista. No depender de avatar/color exclusivamente.
5. Medir rendimiento en 25/50/80 mesas y probar importación/RSVP, liberación explícita, QR, PDF y roles. No desplegar mientras haya QA o seguridad pendientes.

## Orden
Mantener SEC-01 como bloqueo independiente de publicación. Después cerrar UX y comenzar contrato espacial y reservas, seguido de impresión. No fusionar ramas de otros agentes sin revisar diff.
