# Propuesta funcional: organización visual de asientos y recepción
Fecha: 2026-11-28 · Estado: propuesta para implementación, no liberada.
Baseline documental: 6.16.0-rc.42 (README de main). No se presupone la estructura actual de endpoints o tablas: deberá auditarse antes de programar.

## 1. Necesidad observada en un evento real
El exportador actual ofrece un plano general con capacidades y un listado paginado de personas confirmadas. En la práctica, el anfitrión necesitó reconstruir el plano manualmente para indicar en qué lado de la mesa se sienta cada persona, marcar en azul los lugares obligatorios, y distinguirlos de las posiciones simplemente sugeridas. Después necesitó un plano limpio, un listado agrupado por mesa y familia y tarjetas individuales con QR de su mesa, optimizadas para impresión. El objetivo es eliminar esa doble captura y reducir hojas sin sacrificar legibilidad.
La propuesta deriva de los PDFs de organización manual, plano confirmado y QR de mesa, y de la revisión de los PDF rediseñados. No se incluyen documentos con nombres reales, enlaces de QR, tokens ni datos privados del evento en Git.

## 2. Principios
- Extender el editor de mesas existente; no reemplazar el plano ni alterar RSVP, invitaciones, álbum, QR, diseño o permisos aprobados.
- Una sola fuente de verdad: invitado/miembro de grupo y mesa existentes; las posiciones se guardan por identificadores estables, no por texto del nombre.
- Asignación a mesa, posición sugerida y reserva obligatoria son conceptos distintos. Una confirmación RSVP no reserva automáticamente una silla.
- Los lugares sugeridos permiten sentarse en otra posición libre de la mesa; los reservados quedan protegidos hasta modificación explícita autorizada.
- Los elementos físicos que no son asientos (pastel, pista, decoración) no cuentan como plazas disponibles.

## 3. Experiencia visual
En el mismo módulo: vista Plano general | Organización de asientos | Listado por mesa. Cambiar de vista sin perder selección, filtros ni cambios guardados.
- Mantener posición, orientación, forma y escala de mesas y áreas. Mostrar nombres legibles alrededor de cada mesa, en el lado exacto elegido (cabeceras y laterales en rectangulares; perímetro en redondas).
- Seleccionar mesa para ampliar; mostrar todas las plazas, incluso vacías. Seleccionar una silla para buscar/asignar un invitado o editar su estado. Arrastrar y soltar o usar seleccionar origen/destino en móvil y teclado. Intercambiar personas de forma atómica previa confirmación; nunca sobrescribir silenciosamente.
- Marcar/desmarcar reserva obligatoria de forma individual y múltiple. Azul + texto/icono de reserva; neutro para sugeridos; contorno para libres. Leyenda y contraste accesible; no depender solo del color. Nombre corto en plano, nombre completo y familia en detalle.
- Panel de invitados con búsqueda por persona o familia, filtros confirmados/todos, sin mesa, sin silla, reservados/sugeridos; capacidad y plazas libres en tiempo real. Permitir asignar miembros de una familia juntos, sin impedir separarlos intencionalmente.
- Para mesas largas permitir distribución asimétrica y asientos en cabeceras; preservar orden manual y no recalcularlo sin autorización. Mantener pan/zoom y ajuste a pantalla; móvil/tablet con detalle por mesa y controles táctiles.
- Mostrar conflictos de capacidad, invitado duplicado, asiento ocupado, cancelación RSVP o cambios de distribución; ofrecer resolución explícita. No mover ni borrar invitados automáticamente.

Ejemplo esquemático (datos ficticios, no diseño final):
```text
                 Mesa A · 6 plazas
                  [Ana | R]
 [Luis | R]    ┌─────────────┐    [Elena | S]
 [Pablo | S]   │   Mesa A    │    [Libre]
               └─────────────┘
                  [Rosa | S]
 R = reservado; S = sugerido
```

## 4. Listado y recepción
- Mostrar mesa → familia/grupo de invitación → personas, sin repetir nombre familiar junto a cada miembro. Una fila compacta por persona o grupo con nombres individuales, estado de reserva y ubicación cuando proceda. Conservar etiquetas reales del grupo aunque dos personas tengan mismo apellido.
- Orden natural de mesas según plano o elección del anfitrión; ordenar familias por nombre o posición, y distinguir homónimos mediante identidad interna. Mostrar niño/adulto cuando sea pertinente, sin inventar nombres de acompañantes sin identificar.
- Búsqueda rápida en tablet/móvil para el personal autorizado: encontrar persona/familia, ver mesa, lugar reservado o sugerido y resaltar ubicación en plano. Modo recepción de solo lectura por defecto; no modificar RSVP ni marcar asistencia automáticamente. Registro de llegada, si existe, se integra mediante flujo autorizado separado.
- Resumen por mesa y global: capacidad real, asignados a mesa, con silla, reservas, sugeridos, sin silla, libres; evitar contar elementos decorativos. Filtros consistentes entre plano, listado y PDF.

## 5. Documentos imprimibles
Generar desde el mismo estado guardado, con identidad visual efectiva del evento, sin recaptura:
1. Plano limpio en una página: nombres junto a sillas, leyenda mínima, mesas y áreas. No repetir la familia por silla ni añadir estadísticas extensas. Adaptar tamaño a número de mesas y mantener tipografía legible.
2. Plano + listado por mesa/familia: modo compacto de una hoja tabloide (11 × 17 pulgadas, orientación según espacio), o carta/A4 con plano y listado en dos páginas cuando haga falta. Evitar cortes de familias y encabezados huérfanos; paginación explícita si no cabe, sin reducir texto hasta hacerlo ilegible.
3. Tarjetas personales solo para plazas reservadas, con nombre, mesa, indicación “Lugar reservado”, identidad del evento y QR general original de esa mesa para compartir fotos. Si hay varias plazas de un mismo grupo, una tarjeta por persona/asiento reservado. No generar tarjetas para sugeridos salvo selección expresa. Vista previa y selección de mesas/invitados antes de imprimir.
4. QR generales de mesa: reutilizar el set existente, opciones de 2 o 3 tarjetas por hoja carta/A4 horizontal, guías de corte y última página sin duplicados. Mismo QR por mesa en tarjetas personales y generales; preservar destino original, zona silenciosa, contraste y dimensión física suficiente. No recrear tokens ni publicar URLs privadas.
5. Exportación de listado solo, si se necesita, y selección de confirmados/todos. Indicar fecha/revisión de datos en documento operativo; no incluir identificadores internos ni información privada innecesaria.

## 6. Contrato lógico a validar con código existente
Conceptos propuestos, no nombres de tablas/API definitivos:
- Mesa: ID, evento, geometría, capacidad y colección de posiciones estables.
- Posición: ID, mesa, orden/lado/coordenadas relativas, estado de plaza. Ocupación = miembro de invitación (o acompañante estable) + modalidad sugerido/reservado.
- Permitir miembro asignado a mesa sin posición y posición vacía. Un miembro no puede ocupar dos posiciones ni tener posición en mesa ajena a su asignación.
- Validación de pertenencia al evento, permisos, capacidad, concurrencia y transacciones al mover/intercambiar. Guardado idempotente y control de revisiones/conflictos; autosave con estado visible y recuperación ante error. Exportar una instantánea consistente.
- Migración aditiva, compatible con eventos existentes; preservar posiciones reales si ya están disponibles y no convertir posiciones visuales inferidas en reservas obligatorias. Si solo hay mesa asignada, conservar sin posición hasta elección explícita. No reseed, no pérdida de datos; snapshot antes de producción y prueba de rollback.
- Respetar aislamiento multiusuario/multievento, roles/entitlements vigentes, privacidad del listado y mecanismo QR existente. Las vistas y PDF de organización no deben ser públicos por defecto.

## 7. Prioridad y fases
P0 (primera entrega útil): auditar editor y exportadores actuales; asignación por posición, reserva/sugerencia, nombres en plano, búsqueda por familia, persistencia, lista agrupada, PDF plano + lista y tarjetas QR 2/3 por hoja. Priorizar entrega segura antes de cualquier despliegue con evento real.
P1: modo recepción optimizado táctil, resaltado de mesa, acciones de familia y filtros avanzados; revisar si alguno ya existe y reutilizarlo.
P2: refinamiento de grandes eventos, exportaciones adicionales y ajustes de papelería, sin ampliar el alcance de P0.

## 8. Criterios de aceptación / QA (pendientes)
- Mesa rectangular, redonda, asimétrica y con cabeceras: nombres se ven en posición correcta, incluidas plazas libres.
- Crear, mover, intercambiar, quitar y reservar sin duplicación; recargar conserva identidad, posición y modalidad.
- Invitados de una misma familia agrupados; homónimos y acompañantes sin nombre no se fusionan. Comparar capacidad/asignados/reservados entre interfaz y PDF.
- Cambiar RSVP, capacidad o geometría no pierde reservas silenciosamente. Simular conflicto entre dos sesiones.
- Validar eventos legacy y múltiples eventos/usuarios; accesos no autorizados denegados. Ensayar backup/migración/rollback con datos ficticios.
- Simular evento de ~60 personas, mesas largas, nombres extensos y familias numerosas; escritorio, tablet y móvil. Listado legible en carta y tabloide; plano no cortado ni superpuesto.
- Imprimir tarjetas 2/3 por hoja, comprobar cortes y escanear físicamente todos los QR de una muestra de mesas; verificar destino original y ausencia de tarjetas sugeridas por defecto.
- Regresión RSVP, editor previo, QR/fotos, exportaciones existentes y permisos. Ejecutar suites aplicables del repo y QA visual/físico; registrar evidencia real, no declarar aprobado por esta propuesta.

## 9. Relevo para desarrollo
Localizar primero el editor, modelos de invitados/miembros, asignaciones, exportadores y QR reales. Documentar brechas y decisiones técnicas; evitar nuevas entidades redundantes. Implementar en rama separada con pruebas, fixtures anonimizados y capturas antes/después. Entregar PR de implementación con migración, validación y guía de uso. Este documento no autoriza despliegue ni cambios sobre el evento de producción.
