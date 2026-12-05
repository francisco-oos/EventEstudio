# SEC-01 — Remediación de dependencias RC42 (2026-12-05)

Estado: investigación y candidato aislado. NO desplegar. Rama desde main RC42, sin UX. Auditoría de referencia: https://github.com/francisco-oos/EventEstudio/actions/runs/47575233668 (12 hallazgos: 1 crítico, 5 altos, 6 moderados). La presencia de una dependencia vulnerable no demuestra explotación del evento.

## Inventario y decisión
| Paquete | Lock RC42 | Candidato | Motivo |
|---|---|---|---|
| proxy-addr | 2.0.7 | 2.0.8 | GHSA-jqcg-44mw-7w3h, IP spoofing crítico; transitiva de Express |
| express | 4.22.2 | 4.22.3 | Mantener rama 4, evitar migración mayor; actualizar transitivas |
| body-parser | 1.20.6 | 1.20.9 | GHSA-27r3-jxmh-p828; mantener major 1 |
| qs | 6.16.0 | 6.16.1 | GHSA-6pq8-jhm2-2vcw; override anterior fijaba versión vulnerable |
| compression | 1.8.1 | 1.8.2 | GHSA-vc2v-76pw-4v95 |
| adm-zip | 0.6.0 | 0.6.1 | Conjunto de fallos ZIP, incluido GHSA-8238-w5pm-2374 |
| multer | 2.2.0 | 2.5.0 | Conjunto de fallos multipart, incluido GHSA-q7qp-rjg7-q26m |
| brace-expansion | 5.0.9 | 5.0.12 | GHSA-q2hr-2g5m-vwhr, GHSA-qhr7-859c-m2p7, GHSA-6j4f-fj2g-mc7p |
| minimatch | 10.2.5 | 11.0.10 | GHSA-g3hv-75wg-m249 y GHSA-c859-jr93-m5j4, salto mayor requiere QA de archiver/readdir-glob/Excel |

Referencias oficiales: https://github.com/advisories/GHSA-jqcg-44mw-7w3h , https://github.com/advisories/GHSA-27r3-jxmh-p828 , https://github.com/advisories/GHSA-6pq8-jhm2-2vcw , https://github.com/advisories/GHSA-vc2v-76pw-4v95 , https://github.com/advisories/GHSA-8238-w5pm-2374 , https://github.com/advisories/GHSA-q7qp-rjg7-q26m , https://github.com/advisories/GHSA-q2hr-2g5m-vwhr , https://github.com/advisories/GHSA-c859-jr93-m5j4 .

## Exposición y puertas de aceptación
- El servidor usa trust proxy numérico (1) solo si TRUST_PROXY=true; el advisory crítico describe subredes IPv6 configuradas, por lo que no se ha demostrado exposición directa a ese caso en RC42. Aun así actualizar y verificar que Railway es único proxy confiable, rate limiting, IP y logs. No cambiar trust proxy a true globalmente.
- JSON/urlencoded, compresión, carga multipart, respaldo/restore ZIP, Excel y álbum/fotos son superficies afectadas. Mantener límites, permisos y validación. Revisar dependencias transitivas en lock, no confiar en que cambiar package.json basta.
- npm genera lock real en runner; sin audit fix --force, sin sustituir integridad, sin desactivar alertas. Requerir npm audit --omit=dev --audit-level=low sin hallazgos, npm ci reproducible, Node 22 y 20 según soporte existente, seguridad, smoke, permisos, pagos, restore, Excel y exportación ZIP, Docker y regresiones aplicables.
- El test visual histórico RC32 ya falla en main; no suprimirlo ni confundirlo con la seguridad. Diagnóstico separado, gate final pendiente.
- Si una dependencia no dispone de versión segura o rompe compatibilidad, evaluar sustitución encapsulada con pruebas de equivalencia y migración. No reescribir ZIP, Express ni upload sin demostrar necesidad.
- Sin datos reales, claves, cambios en producción ni merge. El workflow candidato tiene solo lectura, exporta únicamente package.json y package-lock.json y usa npm para generar metadata. No persistir archivos hasta recuperar y revisar el resultado. Versiones objetivo basadas en advisories, aún no validadas por ejecución.

## Primera ejecución
Run 47577012272: npm resolvió las nueve versiones; la auditoría no reprodujo los 12 hallazgos iniciales, pero detectó GHSA-3924-r96c-gp9w (baja, minimatch 11.0.8). Aviso actualizado el 4 de diciembre de 2026; parche 11.0.10. Se actualiza el candidato y se conserva el gate de cero hallazgos. Las pruebas funcionales fueron omitidas por el gate fallido, no se declaran aprobadas.

## Segunda ejecución y consolidación
Run [47577099303](https://github.com/francisco-oos/EventEstudio/actions/runs/47577099303), job 145852827352, completado success. npm audit --omit=dev --audit-level=low: 0 vulnerabilidades; npm ci: 288 paquetes, 0 vulnerabilidades. Pasaron las nueve suites de test:security, smoke RC42, RC23 E2E (108 solicitudes, p95 253.1 ms), RC33 commerce E2E, RC41 estático y auditoría estructural. Se recuperaron los manifiestos exactos generados por npm del log (4 y 83 bloques base64 consecutivos) y se versionan sin modificar su contenido. Blobs: package.json 3b160ebfed1815a2627cf7214dcd881f10b896e5; package-lock.json b94bed1389db7cdc52a3846c922273b1518b420b. No se cambia la versión de aplicación ni su esquema, datos ni producción. CI del commit final debe validar los manifiestos persistidos; gate visual RC32 preexistente pendiente. Node 20 y Docker se comprobarán con ese commit. No afirmar exposición o explotación. Mantener revisión de configuración del proxy en entorno autorizado antes de desplegar.

## Verificación del commit persistido
CI 47578551367: Docker PASS; npm ci Node 20/22 PASS. El gate general Node 22 se detuvo en tests/local-network.js:42, que fijaba Express 4.22.2; no es un fallo de ejecución HTTP. Se actualiza esa expectativa a 4.22.3 y se agregan verificaciones de las nueve versiones parcheadas del lock. No se reduce cobertura. El workflow SEC ahora prueba directamente los manifiestos versionados, con Node 20 y 22, sin regenerarlos. Auditoría con umbral low, instalación exacta, test:security, smoke, RC23 y RC33 E2E, auditoría estructural. El candidato anterior y sus logs quedan como evidencia histórica. No desplegar sin revisar resultados; gate visual histórico RC32 no se desactiva.
