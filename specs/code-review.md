# Revisión independiente de código y seguridad

14 de diciembre de 2026 · Reviewer/Seguridad · OpenAI Codex GPT-6 · base `8048663`, PR #51 integrado en develop. Alcance local académico, Issues #4–#21. Se cotejaron código, [reglas](business-rules.md), [contrato](api.md), [modelo](data-model.md), [suite y matriz](test-report.md) y [evidencia anterior](ai-log.md). Los identificadores U e I remiten a esa suite. Esta revisión estática y dirigida no equivale a una auditoría exhaustiva.

## Hallazgos y decisión

| Gravedad | Ubicación | Problema, riesgo y evidencia | Corrección sugerida y estado |
|---|---|---|---|
| Crítico | bun.lock:389, backend/src/schemas/environment.ts:6 | mongodb 6.22.0 afectado por [GHSA-qmhq-mh7j-xr7c / CVE-2026-126837](https://github.com/advisories/GHSA-qmhq-mh7j-xr7c). La resolución SRV puede redirigir tráfico. bun audit de QA dio 1. La validación acepta únicamente mongodb:// y se usan hosts explícitos. | Mantener sin SRV. Corregido desde 7.8.0. Pendiente de migración. |
| Medio | bun.lock:389, backend/src/db/mongo.ts:7 | [GHSA-c5cf-gf4q-92vj / CVE-2026-126835](https://github.com/advisories/GHSA-c5cf-gf4q-92vj). Posible fuga de token al combinar callback OIDC con ENVIRONMENT. El cliente actual no configura estos callbacks. | Mantener esa restricción. Corregido desde 7.9.0. Pendiente. |
| Bajo | backend/tests/integration.test.ts:70 | El cliente de pruebas convierte JSON a any. Puede ocultar errores de forma al compilar, aunque se comprueban respuestas en ejecución. Único any explícito encontrado en TypeScript. | Tipar progresivamente las respuestas o validarlas desde unknown. Pendiente de mantenimiento. |
| Bajo | backend/tests/integration.test.ts:243 y 300 (I06 e I07) y frontend/src/pages/Lists.tsx:58 | Los escenarios largos y el componente Contents mezclan varios pasos, con riesgo de dificultar el diagnóstico. El manejo de formularios repite validación de cantidades en el cliente. | Extraer preparaciones comunes cuando crezcan los casos. Mantener la validación de servidor y el límite de 20 pruebas. Pendiente de mantenimiento. |

La gravedad publicada es crítica para SRV y moderada para OIDC. Ambos avisos siguen pendientes. La exposición actual es limitada porque la demostración usa hosts explícitos sin SRV ni callbacks OIDC. No se identificó una ruta activa para esos dos fallos en la configuración revisada. Se conserva 6.22.0 por instrucción de Diego para la demostración. La aceptación del riesgo sigue en manos del director. No se identificó otro defecto crítico o medio con exposición confirmada que justificara cambiar producción.

## Controles revisados

- **Despliegue local.** Compose publica únicamente en loopback. El filtro de contexto excluye archivos privados y el único argumento público de compilación es VITE_API_URL. El script de seed no se ejecuta al arrancar. Si se definen ADMIN_* al crear el servicio, quedan accesibles en su entorno para operadores Docker. Usar la inyección temporal de la guía y evitar compartir volcados de configuración. MongoDB sin autenticación requiere aislamiento del equipo.

- **Secretos.** En los 55 commits alcanzables por referencias locales antes de esta intervención se buscaron nombres de archivos sensibles y patrones en líneas añadidas de parches de texto, incluidos tokens GitHub, PEM, JWT, URI con credenciales, asignaciones y cadenas hexadecimales. Los candidatos correspondieron a esquemas, una expresión de PowerShell y un digest de respaldo. Solo se versionaron ejemplos de entorno. Sin credenciales identificadas. Los patrones no cubren formatos desconocidos, binarios ni objetos no alcanzables.
- **Sesión y navegador.** JWT HS256 con esquema estricto, usuario recargado y roles por ruta. AuthContext mantiene la sesión en memoria, aborta solicitudes y descarta cierres de otra sesión ante 401 tardío. Sin localStorage ni inserciones HTML crudas detectadas en frontend/src. React escapa el texto. Un XSS activo aún podría utilizar la sesión. Fetch limita destinos a la API, omite cookies y rechaza redirecciones. CORS compara el origen completo, también en preflight. I02 y recorrido Edge HU-03.
- **Entradas y errores.** Zod estricto, ObjectId validado y campos de consulta explícitos. La búsqueda usa includes en minúsculas, sin regex construida con entrada del usuario. I01 rechaza un operador como correo. utils/errors.ts limita los detalles a confirmaciones administrativas, con mensajes públicos y sin trazas. Revisar logs externos antes de exponer la app.
- **CSV y recursos.** middleware/multipart.ts:59 exige multipart/form-data, delimitador válido y una parte file con nombre. Se comprueba el contenido UTF-8 y encabezado independientemente de extensión y MIME de parte, que no son garantías del formato. Límites de 1100 KiB de cuerpo, 1 MiB de archivo, 1000 filas, 5 importaciones, 10 registros o logins y 300 solicitudes por IP y minuto en memoria. JSON hasta 2 MiB. El archivo se procesa como datos, sin ejecutar fórmulas. No hay exportación a hojas de cálculo.
- **Mantenibilidad.** Rutas, esquemas, servicios puros y repositorios por dominio. compare comparte summarizeAmounts con dashboard y listas. La repetición de límites en UI da respuesta rápida, la API decide. db/transaction.ts:26 concentra reintentos, instantánea y confirmación por mayoría. Preservar la distinción entre aborto y commit incierto. Sin any explícito en producción. AbortSignal.any es un método.

## Trazabilidad de reglas

Rutas relativas a backend/src. Resultado favorable por inspección y evidencia combinada para cada regla, sujeto a los riesgos anteriores.

| Regla | Código y control | Evidencia |
|---|---|---|
| BR-01 | schemas/auth y services/auth normalizan correo y fijan consumer | I01 |
| BR-02 | utils/password Argon2id, 65536 KiB, dos iteraciones, admin en seed, proyección pública y error genérico | I01 y seed #45 |
| BR-03 | utils/jwt:22 firma, duración de 3600 s, iat ≤ ahora < exp y middleware/auth:10 | U12, I01–02 |
| BR-04 | routes/catalog, stores y prices exigen admin en escrituras | I02, I06 |
| BR-05 | db/lists filtra por dueño también en comparación y ranking, 404 indistinguible | I02–03 |
| BR-06 | services/products:22 valida nombre y categoría, services/catalog bloquea baja | I04 |
| BR-07 | services/products filtra candidatos por categoría y subcadena literal | I04 |
| BR-08 | services/stores conserva sucursales embebidas, sin precios propios | I05–06 |
| BR-09 | services/products comprueba listas antes de confirmar | I03 |
| BR-10 | services/products y stores validan impacto y revisión en transacción | I04–05 y rollback HU-07 |
| BR-11 | schemas/prices y utils/csv aceptan centavos positivos y referencias existentes | U10, I06 |
| BR-12 | utils/calendar y services/prices:24 día real de Panamá | U10, I06 |
| BR-13 | db/indexes y db/prices clave única y upsert | I06 |
| BR-14 | db/compare:4 fecha descendente hasta hoy por par | I06, I08 |
| BR-15 | services/compare omite ausentes de los cálculos | U03, I08 |
| BR-16 | summarizeAmounts devuelve ambos extremos y todos los mínimos | U02, I08 |
| BR-17 | services/compare diferencia entre ahorro cero y null | U03 |
| BR-18 | services/lists CRUD privado y edición de líneas | I03, I07 |
| BR-19 | schemas/lists y services/lists:72 cantidades acumuladas y 1000 líneas | I07 |
| BR-20 | services/compare:46 salida vacía sin clasificación | U09, I07 |
| BR-21 | buildListComparison suma cantidades o informa faltantes sin total | U06–07, I07 |
| BR-22 | services/compare orden estable de completos y empates | U08–09 |
| BR-23 | summarizeAmounts sobre totales completos | U08–09, I07 |
| BR-24 | services/history valida rango y db/history incluye extremos | I08 |
| BR-25 | services/history:12 división BigInt y redondeo con signo | U04, I08 |
| BR-26 | summarizePoints separa un punto de cero observaciones | U05 |
| BR-27 | db/dashboard y services/dashboard:50 intersección y agrupación por producto | I08 |
| BR-28 | buildSummary toma última observación del rango y conserva series | U01, I08 |
| BR-29 | routes/prices:15 y utils/csv:45 permisos y encabezado | U11, I02, I06 |
| BR-30 | utils/csv:70 mapa por nombre recortado, sensible a mayúsculas | U11, I06 |
| BR-31 | utils/csv:79 valida filas por separado | U11, I06 |
| BR-32 | services/csv:12 escrituras secuenciales en transacción | I06 |
| BR-33 | evaluateRows informa totales, fila física y causa | I06 |

## Borradores sin publicar

1. **Migrar el driver MongoDB para resolver los dos avisos SRV y OIDC.** Reproducir con bun audit, evaluar mongodb ≥7.9.0 compatible con Bun en rama aislada y revisar cambios de API. Exigir ausencia de ambos avisos, typecheck, 20 pruebas sin omisiones, seed repetible y regresión de transacciones en rs0. Requiere autorización para cambio mayor.
2. **Mejorar diagnóstico y tipos en los escenarios de integración.** Sustituir el cast de la línea 70 por validación de respuestas y separar preparaciones de I06 e I07. Conservar los casos límite, resultados y recuento de pruebas. Prioridad baja.
