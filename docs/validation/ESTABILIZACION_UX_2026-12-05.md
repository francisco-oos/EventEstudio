# Estabilización y alcance del ciclo (2026-12-05)

- Se integra el lockfile SEC-01 auditado, sin regenerarlo; las dependencias y overrides de la rama UX coinciden con el candidato validado. Se conserva su historial de merge.
- Se elimina closeLightbox sin llamadas, sustituido por el controlador del visor.
- RC32: el fixture de catálogo omitía surfaceTextures, typographyPresets y layoutFamilies presentes en el API real. Ahora lee los archivos de configuración y sirve el script de color real. Se preservan las aserciones. Verificar en CI.
- Aclaración de uso: ampliar cupo de invitación después de confirmar ya funciona. Los nombres repetidos corresponden a plazas adicionales intencionales sin nombre. Preservar identidad de asiento al editar, no crear otro mecanismo de cupo ni deduplicar por nombre.
- Proveedores, presupuesto, inventarios y planificación avanzada diferidos por decisión del usuario. Priorizar editor espacial, reservas, impresión, UX pública y recepción. No desplegar ni cambiar main.
