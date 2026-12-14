# Bitácora de desarrollo agéntico

Una entrada por tarea. Registrar únicamente resultados comprobados y decisiones humanas reales.

| Fecha | Agente/rol | Herramienta y modelo | Prompt resumido | Resultado | Decisión humana | Correcciones humanas |
|---|---|---|---|---|---|---|
| 2026-12-12 | Setup | ChatGPT / GPT-6.2; Python, Git local, consulta documental web | Inicializar estructura, reglas, skills, MCP y Git | Estructura y configuración generadas; Git inicializado y ramas verificadas en el entorno de entrega. En esa etapa, el repositorio aún no se había publicado en GitHub. Bun y Docker no disponibles en el entorno; pruebas no ejecutadas y aún no existen. MCP GitHub configurado para Issues/PR; MCP MongoDB para inspección de colecciones en solo lectura; ninguno ejecutado ni conectado. | Diego definió stack, alcance y reglas; la revisión del Setup quedó pendiente en esa etapa. | Ninguna comunicada todavía. |
| 2026-12-12 | Setup | OpenAI Codex / modelo pendiente de confirmación humana | Migrar las siete skills, los servidores MCP y la guía de desarrollo al entorno de Codex (#1). | Siete skills de 18 líneas con YAML válido. TOML validado y ambos servidores habilitados al cargar la configuración directamente en la CLI. GitHub MCP para Issues y PR y MongoDB MCP para consultar colecciones en solo lectura. En la sesión de migración quedaron las conexiones sin verificar por ausencia de ambas variables en la sesión. Issue abierto confirmado con gh. bun test terminó con código 1 por ausencia de pruebas. | Diego decidió sustituir Cursor por ChatGPT + Codex + Visual Studio Code. | Pendientes al finalizar la migración. |
| 2026-12-12 | Setup | OpenAI Codex / modelo pendiente de confirmación humana | Validar GitHub MCP y documentar las verificaciones del director en `feat/setup-codex` (#1). | Ambos MCP respondieron a consultas de lectura. El Issue #1 sigue abierto. La ejecución de `bun test` no encontró pruebas. | Diego confirmó el entorno. En ese momento quedaban pendientes la revisión y la aprobación. | Diego resolvió el conflicto del puerto 27017 y corrigió temporalmente la autenticación de GitHub. |
| 2026-12-13 | Setup | OpenAI Codex / modelo exacto pendiente de confirmación humana | Corregir la documentación del Issue #1 tras la revisión técnica. | Se unificó la tabla y se confirmó que `bun.lock` está preparado en el área de staging de Git. | Diego revisó y aprobó la configuración técnica. Siguen pendientes la aprobación definitiva, el commit y la integración mediante Pull Request. | Diego confirmó ChatGPT / GPT-6.2 para la estructura inicial y solicitó revisar los modelos de Codex, el estado de `bun.lock` y el formato de la tabla. |
| 2026-12-13 | Product Owner | OpenAI Codex | Definir alcance, reglas, backlog y aceptación del Issue #3 en `docs/specs-funcionales`. | Se actualizaron `specs/outcome.md`, `specs/business-rules.md`, `specs/acceptance-criteria.md` y esta bitácora, y se creó `specs/backlog.md`. Se documentaron 18 historias, 33 reglas y 57 criterios. | Diego fijó alcance, stack, módulos, fórmulas y fases. Solicitó dejar los cambios locales sin crear Issues funcionales ni PR. | Revisión y correcciones de Diego pendientes. |

## Propuestas del Product Owner para el Issue #3

- Registro con correo único y contraseña. Bloquear la eliminación de productos en listas y exigir confirmación para eliminar precios dependientes o sucursales en cascada.
- Usar el día de Panamá, sumar cantidades repetidas y calcular el dashboard con el último precio de cada par dentro del rango. Para CSV, usar nombres exactos sin espacios exteriores y conservar la última fila válida por combinación.
- Verificar las funciones de base mediante API en Sprint 1 e integrar las vistas en Sprint 2. Medir el minuto desde la apertura de una lista preparada. Estas propuestas, prioridades y estimaciones quedan pendientes de revisión.
- `bun test` desde la raíz con Bun 1.3.11 terminó con código 1 y `No tests found!`. No se ejecutaron pruebas. Las metas de uso y QA siguen pendientes.

## Verificaciones e intervenciones del director en el Issue #1

- **Repositorio y entorno.** Diego confirmó la publicación privada de `Diegoalevq/compareprice`, las ramas `main` y `develop` locales y remotas y la creación de `feat/setup-codex`. Verificó las siete skills migradas a `.agents/skills/` (18 líneas cada una) y la configuración MCP en `.codex/config.toml`.
- **Docker y MongoDB.** Docker Desktop inicialmente estaba inactivo. Al iniciarlo, el servicio nativo de MongoDB en Windows ocupaba el puerto 27017. Diego detuvo ese servicio y el ping a MongoDB en Docker devolvió `{ ok: 1 }`.
- **MongoDB MCP.** El servidor configurado en modo de solo lectura respondió a `list_databases` con `admin`, `config` y `local`. La base `compareprice` aún no existe porque no se han insertado datos.
- **Autenticación de GitHub.** Tras el error `invalid HTTP header: failed to parse header value`, Diego revisó `GITHUB_TOKEN` y usó temporalmente el token obtenido con `gh auth token`. Confirmó el acceso al repositorio privado mediante la API REST y reinició Visual Studio Code con las variables de entorno. GitHub MCP se inició correctamente.
- **Validación con GitHub MCP.** Codex encontró el repositorio privado con `mcp__github__search_repositories` y consultó el Issue #1 con `mcp__github__issue_read`. El título era «Adaptar entorno de desarrollo a OpenAI Codex» y el estado era abierto (`open`).
- **Seguridad pendiente.** El token de GitHub CLI tiene permisos más amplios de los necesarios. Se recomienda sustituirlo por uno limitado a este repositorio y a los permisos necesarios para Issues y PR.

## Decisiones técnicas revisadas por el director
- Siete skills para nueve roles: Setup + DevOps y QA + Reviewer/Seguridad comparten skill; los roles siguen separados.
- Única excepción a commit directo en main: commit inicial sin Issue solicitado explícitamente.
- develop es base de trabajo y main de entregas; Diego confirmó la publicación del repositorio privado.
- Desde el Issue #1, Codex detecta las skills en `.agents/skills/<nombre>/SKILL.md`. En Windows se usa `cmd.exe /d /c` para iniciar npx con hasta 60 segundos para el arranque.
- MongoDB local con puerto ligado a localhost y volumen persistente; Compose solo inicia MongoDB en esta fase. API y frontend todavía sin implementación.
- MCP remoto oficial de GitHub por token de entorno y MCP MongoDB de solo lectura por npx. Ambas conexiones se verificaron durante el Issue #1.
- Se añadió `package.json` en la raíz para los workspaces. Se generó `bun.lock` mediante `bun install` y se incluye en los cambios del Issue #1.

## 2026-12-13 · Cierre de Setup (#1)

GitHub MCP confirmó el cierre del Issue #1 y la integración del PR #2 en `develop`. Git confirmó el commit del agente `6dcff89` y el de integración `78bda71`. Según el director, Diego aprobó e integró los cambios y al cierre del Setup el directorio de trabajo estaba limpio y `develop` sincronizado.

## 2026-12-13 · Product Owner · Auditoría funcional (#3)

- **Herramienta.** OpenAI Codex. Diego y ChatGPT revisaron los cinco documentos y emitieron una evaluación técnica favorable con correcciones pendientes.
- **Encargo y resultado.** Se ajustaron `business-rules.md`, `backlog.md` y `acceptance-criteria.md` y se actualizó esta bitácora. Se precisaron credenciales, nombres únicos, referencias CSV, borrado sin dependencias, exactitud al centavo, empates y series por producto y periodo.
- **Decisión del director.** HU-10, HU-17 y HU-18 pasan a Must. Solo HU-08 queda como Should. Se mantienen 18 historias (17 Must y 1 Should), 33 reglas y 57 criterios, sin cambiar estimaciones ni milestones.
- **Propuesta de revisión.** Conservar identificadores y ampliar escenarios. Distinguir mayúsculas en la coincidencia exacta del CSV y omitir esa distinción al validar unicidad. Quedan para Arquitectura las tecnologías de autenticación, hash, sesiones y representación monetaria.
- **Validación.** `bun test` en la raíz (Bun 1.3.11) terminó con código 1 y `No tests found!`. No se ejecutaron pruebas. La meta de QA sigue en 15–20. Aprobación definitiva de Diego pendiente.

## 2026-12-13 · Product Owner · Publicación del backlog (#3)

- **Encargo y autorización.** Tras la auditoría y las correcciones, Diego autorizó publicar las 18 historias, enlazar sus dependencias y documentar la trazabilidad en `docs/specs-funcionales`. Se usó OpenAI Codex (GPT-6) con la skill `product-owner`.
- **Comprobación previa.** GitHub MCP (`get_me`, `list_issues` y `search_issues`) confirmó el contexto y permitió descartar duplicados abiertos y cerrados. Solo existían #1 cerrado y #3 abierto. Se validaron 18 historias, 33 reglas, 57 criterios y 23 dependencias directas válidas sin ciclos.
- **Configuración en GitHub.** MCP no ofrecía creación de etiquetas ni gestión de milestones. El entorno restringido bloqueó la primera consulta de red. Con acceso autorizado, GitHub CLI permitió consultar y crear 12 etiquetas (`gh label list` y `gh label create`) y 3 milestones sin vencimiento (`gh api`, GET y POST). Se reutilizaron 0 etiquetas y 0 milestones. Se comprobaron nombres, colores y descripciones según correspondía.
- **Publicación y verificación.** Con GitHub MCP (`issue_write` e `issue_read`) se crearon 18 Issues (#4–#21), se reutilizaron 0 y se actualizaron las dependencias de 17 historias con los números reales. HU-01 no tiene dependencias. Se cotejaron títulos, cuerpos completos, cinco etiquetas por historia, milestones y tabla de trazabilidad. La consulta final confirmó 18 historias únicas abiertas y #3 abierto. Hay 17 Must y una Should (HU-08). Los sprints 1, 2 y 3 tienen respectivamente 9, 9 y 0 historias. Ninguna se considera implementada.
- **Verificación local.** Solo se amplían `specs/backlog.md` y `specs/ai-log.md`. Los cambios previos en outcome, reglas y criterios conservan sus hashes. `git diff --check` terminó con código 0 y avisos de LF a CRLF. `bun test` en la raíz con Bun 1.3.11 terminó con código 1 y `No tests found!`. Se ejecutaron cero pruebas.
- **Revisión humana.** Quedan pendientes la revisión y posibles correcciones de Diego, la preparación de cambios, el commit, el push, el Pull Request y la aprobación e integración definitivas por el director.

## 2026-12-13 · Cierre de Product Owner (#3)

Diego informó su aprobación e integración humana el 13 de diciembre de 2026. GitHub MCP confirmó el [Issue #3](https://github.com/Diegoalevq/compareprice/issues/3) cerrado y el [PR #22](https://github.com/Diegoalevq/compareprice/pull/22) integrado en `develop`. Git local identificó el commit del agente `92f0069` y la integración `89f7de9` con ese commit como segundo padre.

Se verificaron en GitHub MCP las 18 historias funcionales abiertas (#4 a #21), 17 Must y una Should, sus títulos y 12 etiquetas personalizadas distintas. Las asignaciones se distribuyen en dos grupos de nueve. La consulta de lectura de milestones con GitHub CLI confirmó los tres, incluido Sprint 3 de calidad y entrega sin historias funcionales. Los documentos aprobados contienen 33 reglas de negocio y 57 criterios de aceptación. Este cierre actualiza el estado de la revisión pendiente en el registro anterior.

## 2026-12-13 · Arquitecto · Propuesta inicial (#23)

- **Agente y encargo.** OpenAI Codex (GPT-6), skill `architect`, en `docs/arquitectura`. Diseñar arquitectura, persistencia, contratos para desarrollo paralelo y plan de despliegue, sin implementación. GitHub MCP confirmó abierto el [Issue #23](https://github.com/Diegoalevq/compareprice/issues/23).
- **Resultado.** [Arquitectura](architecture.md) con roles de cada capa, seguridad, exactitud, seed y plan de tres servicios. [Modelo](data-model.md) con seis colecciones, campos, índices y referencias. [API](api.md) con 37 operaciones funcionales, un healthcheck técnico y trazabilidad. Se actualizó `specs/ai-log.md` conservando los registros anteriores.
- **Decisiones propuestas.** React con TypeScript y Context, API modular Bun/Hono, Zod, Argon2id, JWT HS256 en memoria durante una hora, centavos enteros, fecha comercial de Panamá, sucursales y líneas embebidas. Replica set local de un nodo con transacciones, escrituras sobre padres y confirmación de cascadas por revisión.
- **Alternativas descartadas en el diseño.** Microservicios, Mongoose, punto flotante y Decimal128 para dinero, colecciones auxiliares para sucursales o líneas, sesiones distribuidas, índice de texto, standalone para cascadas, agregaciones complejas y gestor adicional de estado.
- **Alcance y dudas.** HU-17 y HU-18 no exigen un ranking global ni nuevos indicadores comerciales. Se propone derivar destacados por par filtrado y reutilizar HU-16 para ranking de lista propia con vigentes, separado del periodo del dashboard. BR-06 deja abierta la identificación semántica de presentaciones. La comprobación propuesta para variantes conocidas requiere revisión administrativa. Los topes técnicos no limitan el tamaño del catálogo de demostración.
- **Verificación documental.** Se cotejaron 18 historias e Issues, sus reglas (33 distintas), los 57 identificadores de aceptación y la matriz. Se revisaron permisos, errores, cálculo, fechas, CSV, integridad, índices y el plan de Docker. Se comprobaron las 38 combinaciones únicas de método y ruta y se analizaron 15 bloques JSON, incluidos ejemplos de ahorro y variación. Los analizadores Mermaid de VS Code aceptaron la sintaxis de ambos diagramas en Node. Para el flujo se omitieron las acciones gráficas que requieren DOM. No se renderizaron los diagramas.
- **Validación local.** `bun test` en la raíz con Bun 1.3.11 terminó con código 1 y `No tests found!`. Cero pruebas ejecutadas. Se revisó el diff. `git diff --check` dio código 0 con avisos de conversión LF a CRLF. `git status --short` mostró solo los cuatro documentos autorizados, sin staging.
- **Limitaciones.** Diseño sin ejecución de API, interfaz, transacciones, seed ni despliegue. El Compose actual sigue con MongoDB standalone. Un nodo carece de redundancia y la sesión se pierde al recargar. Pendientes las pruebas de concurrencia, las 15–20 pruebas automatizadas de QA y la medición de las metas.
- **Decisión y correcciones humanas.** Pendientes de Diego la aprobación de la arquitectura, dependencias, límites, validación de nombres, rutas derivadas y plan de despliegue. Sin correcciones humanas comunicadas para esta propuesta. No se realizaron commits, push, PR ni cambios en Issues.

## 2026-12-13 · Arquitecto · Correcciones de auditoría (#23)

- **Herramienta y encargo.** OpenAI Codex (GPT-6), skill `architect`. Diego y ChatGPT emitieron una evaluación técnica favorable con ajustes pendientes. Aplicar únicamente las correcciones recibidas. El texto adjunto termina en el punto 7 tras «tokens indebidos».
- **Correcciones solicitadas.** En `api.md` y `data-model.md` se acotó BR-06 a nombre completo, unicidad, coherencia de metadatos y base incompleta de AC-HU-05-02. Se preservó la comparación exacta del CSV. En `architecture.md` se distinguieron operaciones atómicas y transacciones, reintentos y confirmaciones inciertas. Se precisaron dependencias propuestas, seguridad, siete comprobaciones preparatorias de DevOps y distribución orientativa de 20 pruebas. La API mantiene la duración de sesión de 3600 segundos.
- **Validación.** Se revisaron manifiestos, diferencias y trazabilidad de 18 historias, 33 reglas y 57 criterios. Se conservaron seis colecciones, 37 operaciones funcionales y una técnica. Se analizaron 9 bloques JSON de API y 6 de persistencia. `git diff --check` dio 0 con avisos LF a CRLF. `bun test` con Bun 1.3.11 dio 1 por `No tests found!`, sin pruebas ejecutadas.
- **Decisión humana.** Aprobación definitiva y revisión de estas correcciones pendientes de Diego. La preparación de `rs0` precederá a Backend tras la aprobación. No se implementaron cambios operativos ni se probaron garantías transaccionales.

## 2026-12-13 · Arquitecto · Finalización de la auditoría técnica (#23)

- **Encargo.** OpenAI Codex (GPT-6), skill `architect`, rama `docs/arquitectura`. El prompt anterior llegó incompleto durante el punto 7. Esta intervención recibió la continuación hasta «FIN DEL PROMPT.» y completó las instrucciones pendientes, conservando las correcciones previas.
- **Decisiones conservadas.** Monolito modular, seis colecciones, Argon2id, JWT HS256 en memoria durante 3600 segundos, importes en centavos y transacciones con control de revisión. Tras la aprobación, DevOps debe preparar y verificar `rs0` de un nodo antes de Backend. La integración final de los tres servicios queda en la fase DevOps prevista.
- **Correcciones.** En `api.md` se delimitó el contenido público de errores, incluidos 404 de ruta y 405 de método con `Allow`. Una confirmación obsoleta sin bloqueos exige 409 `CONFIRM_REQUIRED` y nueva decisión explícita. Se distinguieron cifras originales y adaptaciones de los criterios. Se comprobó que el ranking reutiliza la comparación de lista propia con vigentes, separado de los filtros históricos. Solo se editaron el contrato y esta bitácora en la continuación.
- **Validación documental.** Se revisaron el diff, permisos, errores, transacciones y cálculos de ahorro, totales y variaciones. Se analizaron 9 bloques JSON de API y 6 de persistencia. Se verificaron 38 combinaciones únicas de método y ruta (37 funcionales y una técnica), 18 historias con sus Issues, 33 reglas y 57 criterios trazados.
- **Resultados.** `bun test` con Bun 1.3.11 terminó con código 1 y `No tests found!`, cero pruebas ejecutadas. `git diff --check` dio 0 con avisos LF a CRLF. `git status --short` mostró únicamente los cuatro documentos autorizados sin staging y `git branch --show-current` confirmó `docs/arquitectura`.
- **Limitaciones y decisión humana.** Verificación del diseño y los ejemplos. La seguridad en ejecución, transacciones, infraestructura y pruebas de QA permanecen pendientes. Aprobación definitiva pendiente del director.

## 2026-12-13 · Cierre de Arquitectura (#23)

Diego integró el PR #24 en `develop` y el Issue #23 quedó cerrado. Commit del agente `0b85480`, integración humana `5b664e6`. Al cierre, `develop` estaba sincronizada y el directorio limpio.

## 2026-12-13 · DevOps · Preparación de MongoDB (#25)

- **Encargo y herramientas.** Preparar y validar transacciones antes de Backend en `feat/mongodb-replica-set`. OpenAI Codex (GPT-6), skill `setup-devops`, PowerShell, Git, GitHub MCP, Docker Desktop, Compose, mongosh, MongoDB MCP, Bun 1.3.11 y driver oficial `mongodb` 6.22.0.
- **Inspección y respaldo.** MongoDB 7.0.50 standalone ocupaba el puerto local 27017. Solo existían `admin`, `config` y `local`. Tras parada limpia se comparó con `tar -d` la copia en frío `/backup/data.tar` del volumen de respaldo `compareprice_pre_rs0_b8da8c9d7b8a496796e92a9f7d52d0ce` montado en `/backup`. SHA-256 `cef0bb405ebaee4b72819bbed152cf2238c3cdfa058658198711ff24ee6b9942`.
- **Cambios y correcciones.** Se conservó el servicio `mongodb` con alias `mongo`, publicación exclusiva en `127.0.0.1` y volumen `compareprice_mongo_data` en `/data/db`. El primer arranque dio `ECONNREFUSED`. Se añadió espera activa de ping antes de comprobar la configuración e iniciar solo ante `NotYetInitialized`. El healthcheck solo consulta. Se actualizaron las URI en `.env.example` y las instrucciones del README. El acceso al motor Docker requirió permisos fuera del entorno restringido.
- **Validación.** `docker compose config --quiet` dio 0. `docker compose ps` mostró `healthy`. Antes y después de `docker compose restart mongodb` se observaron los mismos montajes y el mismo `rs0` (id `6b1f2d5c621bcead0d74b700`, versión 1), un miembro `mongo:27017` en PRIMARY e `isWritablePrimary=true`. Conexiones correctas desde Windows por TCP y Bun a `compareprice`, y desde Compose por DNS interno.
- **Transacciones.** En `cp_devops25_0c74622b180d454c8bcdd4cf3a01803b` se confirmó una inserción en cada colección (`left`, `right`). Fuera de sesión se leyó un documento por colección con valor 1. Otra transacción verificó ambos valores en 2 y se abortó. La lectura externa coincidió exactamente con ambos documentos originales. Se cerraron sesiones y cliente. Tras validar nombre, colecciones e identificadores, se eliminó exclusivamente la base temporal y se comprobó su ausencia.
- **MCP.** Se conservó `--readOnly`. Tras indicar el `connectionId` requerido, `list_databases` devolvió solo las tres bases del sistema tanto en `preconfigured` como con la URI nueva. Se cerró la conexión adicional. Se mantuvieron intactos el entorno personal y `.env`.
- **Revisión.** `bun test` dio código 1, `No tests found!`, cero pruebas ejecutadas. Las verificaciones técnicas son independientes de las 15–20 pruebas de QA pendientes. `git diff --check` dio 0 con avisos de finales de línea. `git status --short` mostró solo los cuatro archivos autorizados sin staging y `git branch --show-current` confirmó la rama indicada. Sin commit, push ni PR. Aprobación definitiva pendiente de Diego.

## 2026-12-13 · Cierre de DevOps preparatorio (#25)

GitHub MCP confirmó el [Issue #25](https://github.com/Diegoalevq/compareprice/issues/25) cerrado y el [PR #26](https://github.com/Diegoalevq/compareprice/pull/26) integrado en `develop`. Git identificó la integración `843714095378c70faadc9af707d8cc0008191888` con el commit de DevOps `b5f6a89` como segundo padre. La rama de Backend parte de esa integración. Antes de implementar, Compose informó `healthy`, el driver confirmó el primario escribible de `rs0` en `mongo:27017` y MongoDB MCP respondió en modo de lectura.

## 2026-12-13 · Backend · Infraestructura inicial y HU-01 (#4)

- **Encargo y herramientas**. OpenAI Codex (GPT-6), skill `backend`, GitHub MCP, MongoDB MCP, PowerShell, Git, Docker Compose, Bun 1.3.11 y curl.exe. Implementar únicamente salud y registro público en `feat/backend-register`. GitHub MCP confirmó abierto el [Issue #4](https://github.com/Diegoalevq/compareprice/issues/4). Se comprobaron BR-01, la persistencia de BR-02 y AC-HU-01-01 a AC-HU-01-03.
- **Archivos**. Se actualizaron `.env.example`, `package.json`, `backend/package.json`, `bun.lock` y esta bitácora. Se crearon `backend/tsconfig.json` y, en `backend/src/`, `index.ts`, `app.ts`, `db/{collections,indexes,mongo,users}.ts`, `middleware/{cors,input,limits}.ts`, `routes/{auth,health}.ts`, `schemas/{environment,register}.ts`, `services/auth.ts` y `utils/errors.ts`.
- **Dependencias**. Bun añadió TypeScript 5.9.3 de desarrollo en raíz y Zod 4.6.7 en Backend. Se conservaron Hono 4.13.26, mongodb 6.22.0 y @types/bun 1.4.5. `bun install --frozen-lockfile` comprobó 140 instalaciones sin cambios.
- **Implementación**. Cliente único, seis colecciones tipadas y diez índices de aplicación más los seis `_id_`. Arranque condicionado a la configuración, al primario y a los índices. Salud vuelve a comprobarlos en cada petición. Hono admite base y reloj inyectados. Ventanas fijas alineadas al minuto por IP del socket, sin confiar en cabeceras reenviadas. CORS, límites de bytes durante lectura, validación estricta y errores JSON públicos. Alta atómica de consumer, sin sesión. Se deja el hash ficticio de verificación para el login de HU-02.
- **Validación local**. Se rechazaron 33 configuraciones inválidas y se aceptaron las dos URI previstas con las demás variables válidas. Sin entorno, el inicio terminó con código 1 e indicó solo los nombres de las variables. `bun run typecheck` desde la raíz dio 0. `bun test` desde la raíz dio 1 con `No tests found!` y cero pruebas ejecutadas. Las comprobaciones puntuales con HTTP y `app.request` son independientes de la suite de QA.
- **HTTP**. GET health dio 200 con el cuerpo exacto, 503 sin índices o al desconectar el cliente y 200 al reconectar. El registro dio 201 con correo normalizado y 201 con nombre omitido convertido en null. Duplicado con espacios y mayúsculas dio 409. Dos altas simultáneas del mismo correo dieron 201 y 409. Correo inválido, siete puntos de código, role admin o consumer, clave extra, JSON incorrecto, consulta repetida, nombre inválido, tipo de contenido incorrecto y UTF-8 inválido dieron 400. Origen ajeno dio 403, ruta desconocida 404 y método incorrecto 405 con Allow. Preflight permitido dio 204. Un fallo de escritura con cliente desconectado dio 500 genérico.
- **Límites y persistencia**. Se aceptaron 8 y 128 puntos de código de contraseña y se rechazaron 129. El exceso de 2 MiB dio 413 con y sin longitud declarada. El intento de registro 11 y la solicitud global 301 dieron 429 con Retry-After. Salud y preflight quedaron excluidos. Se comprobaron los cinco campos públicos, la fecha BSON, ausencia de clave en claro y Argon2id con 65536 KiB, dos iteraciones, paralelismo uno y sales distintas. `Bun.password.verify` validó la entrada original con espacios y Unicode. Sin valores sensibles en respuestas ni informes.
- **Incidencias y correcciones**. Docker y la instalación de Bun requirieron acceso fuera del entorno restringido. Se usó entrada estándar para evitar pérdida de comillas en PowerShell. Se corrigió la inferencia de TypeScript de los índices con el tipo del driver y se emitieron errores mediante el contexto de Hono para conservar cabeceras. Tras abortar un cuerpo fragmentado excesivo se indica `Connection: close`. Al reutilizar inmediatamente el socket con fetch de Bun 1.3.11 se observó un 400 vacío en la solicitud siguiente. La secuencia 413 y 400 con ambos errores JSON se verificó con curl.exe y con fetch sin reutilizar esa conexión. Queda esa limitación de transporte para QA.
- **Aislamiento y revisión**. Se usaron bases nuevas `cp_hu01_` con sufijo aleatorio. Se comprobaron su identidad y contenido antes de retirarlas. MongoDB MCP confirmó al final únicamente `admin`, `config` y `local`. MongoDB quedó activo. Se revisaron el diff y los archivos nuevos. `git diff --check` dio 0 con avisos de finales de línea. `git status --short` mostró solo archivos autorizados sin staging. Sin cambios al entorno personal, frontend, Compose, MCP, contratos ni Issues.
- **Decisión humana**. Revisión, aprobación y posibles correcciones de Diego pendientes. No se hizo commit, push ni PR. El futuro PR irá a `develop`. La suite de 15–20 pruebas corresponde a QA. HU-02 y HU-03 siguen pendientes de autorización.

<details>
<summary>Comprobación manual reproducible de HU-01 en PowerShell</summary>

Desde la raíz, con MongoDB local saludable y dependencias instaladas, este comando usa `app.request` sin leer la configuración de la aplicación para escoger la base. Se verificaron 200, 201, 409 y la ausencia final de la base temporal.

```powershell
Push-Location backend
@'
import { MongoClient } from "mongodb";
import { collections } from "./src/db/collections";
import { createIndexes } from "./src/db/indexes";
import { createApp } from "./src/app";

const id = crypto.randomUUID().replaceAll("-", "");
const name = "cp_hu01_" + id;
const email = id + "@example.com";
const client = new MongoClient("mongodb://127.0.0.1:27017/" + name + "?replicaSet=rs0&directConnection=true");
const db = client.db();
const exists = async () => (await db.admin().listDatabases({ nameOnly: true })).databases.some(d => d.name === name);
try {
  if (db.databaseName !== name || await exists()) throw Error("Base inesperada");
  const tables = collections(db);
  try {
    await createIndexes(tables);
    const app = createApp({ db, corsOrigin: "http://localhost:5173" });
    console.log("health", (await app.request("/api/health")).status);
    const body = JSON.stringify({ email, password: crypto.randomUUID() });
    for (let i = 0; i < 2; i++) {
      const r = await app.request("/api/auth/register", {
        method: "POST", headers: { "Content-Type": "application/json" }, body
      });
      console.log("registro", r.status);
    }
  } finally {
    const names = await db.listCollections({}, { nameOnly: true }).toArray();
    for (const { name: key } of names) {
      const filter = key === "users" ? { email: { $ne: email } } : {};
      if (!Object.hasOwn(tables, key) || await db.collection(key).countDocuments(filter)) {
        throw Error("Contenido inesperado. Revisar " + name);
      }
    }
    if (/^cp_hu01_[0-9a-f]{32}$/.test(name) && db.databaseName === name) await db.dropDatabase();
    console.log("base temporal ausente", !await exists());
  }
} finally {
  await client.close();
}
'@ | bun -
Pop-Location
```

</details>

## 2026-12-13 · Cierre de Backend HU-01 (#4)

GitHub MCP confirmó la integración del [PR #27](https://github.com/Diegoalevq/compareprice/pull/27) en `develop`. Git confirmó el commit del agente `c1aba11` y la integración `0a0be47eb24bb3456bdd1f9530e02f1d65351f54`. El director comunicó la revisión favorable y autorizó la publicación. No se atribuye una aprobación formal adicional. El Issue #4 sigue abierto para Frontend y QA.

## 2026-12-13 · Backend · HU-02 Inicio de sesión (#5)

- **Encargo y herramientas.** Implementar exclusivamente POST /api/auth/login en `feat/backend-login` para BR-01, BR-02 y AC-HU-02-01/02. OpenAI Codex (GPT-6), skill `backend`, GitHub MCP, Git, PowerShell, Docker Compose, Bun 1.3.11, MongoDB y Web Crypto. Issue #5 abierto, MongoDB saludable y primario escribible de rs0.
- **Cambios en backend/src.** `app.ts` e `index.ts` inyectan la configuración JWT validada. `schemas/register.ts` pasó a `schemas/auth.ts` con correo compartido y contraseñas de 1–128 puntos Unicode para login y 8–128 para registro. `db/users.ts` consulta por correo. `services/auth.ts` inicializa una vez el hash ficticio Argon2id al cargar el módulo y verifica una vez por intento válido. `routes/auth.ts` reutiliza la serialización pública. `utils/jwt.ts` firma con HS256 y reloj inyectado. `utils/errors.ts` define el 401 común y `middleware/limits.ts` comparte el máximo de diez intentos por IP y minuto.
- **Comprobaciones manuales.** Salud 200, registro 201, consumer y admin temporal 200 con correo normalizado. Web Crypto verificó ambas firmas sobre el texto hexadecimal de la clave temporal. Se comprobaron los campos públicos, HS256, solo sub/iat/exp y duración de 3600 segundos. Contraseña incorrecta, correo inexistente y contraseñas incorrectas de 1 y 128 puntos dieron exactamente el mismo 401. La instrumentación en memoria contó un hash al importar, otro por registro y seis verificaciones para seis intentos válidos. El administrador se preparó por separado. Sin mutaciones de usuarios.
- **Errores y límites.** Contraseña vacía o de 129 puntos, correo inválido, campo extra, JSON inválido, array y consulta dieron 400. Origen ajeno 403, método incorrecto 405 con Allow POST, solicitud combinada 11 con 429 y Retry-After, cliente desconectado 500 genérico. En la primera comprobación de rechazo de role se omitió ese campo y se obtuvo 409 por duplicado. Se corrigió la solicitud y se repitió la serie con 400 para role. Se comprobó la identidad y eliminación de ambas bases temporales. MongoDB siguió en ejecución.
- **Validación y pendientes.** `bun run typecheck` y `git diff --check` dieron 0. `bun test` dio 1 con `No tests found!`, cero pruebas ejecutadas. La suite formal queda para QA. Para reutilizar el ejemplo de HU-01 con la nueva firma de createApp, añadir la opción `jwt: { secret: Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("hex"), expiresIn: 3600 }` solo en esa comprobación local sin login. Sin HU-03 ni seed. Revisión, aprobación y correcciones pendientes de Diego. Sin staging, commit, push ni PR.

## 2026-12-14 · Cierre de Backend HU-02 (#5)

GitHub MCP confirmó el [PR #28](https://github.com/Diegoalevq/compareprice/pull/28) integrado en `develop`. Git identificó la integración `743eafa3430af8013f79217d0ddb8567b9a5d540` con el commit del agente `9740d6e` como segundo padre. El director autorizó el commit, la publicación y la creación del PR. El Issue #5 sigue abierto para Frontend y QA.

## 2026-12-14 · Backend · Autenticación y autorización por rol (#6)

- **Encargo y herramientas.** OpenAI Codex (GPT-6), skill `backend`, GitHub MCP, MongoDB MCP de lectura, PowerShell, Git, Docker Compose y Bun 1.3.11. En `feat/backend-auth`, implementar verificación de JWT, autenticación, permisos por rol y GET /api/auth/me para HU-03. Se confirmó abierto el [Issue #6](https://github.com/Diegoalevq/compareprice/issues/6), MongoDB saludable y el primario escribible de rs0.
- **Archivos y seguridad.** En `backend/src/`, se creó `middleware/auth.ts` con `authenticate`, `requireRole` y contexto tipado. Se actualizaron `app.ts`, `db/users.ts`, `routes/auth.ts`, `utils/errors.ts` y `utils/jwt.ts`. Se extrajo de `routes/health.ts` la comprobación de cuerpo ausente a `middleware/input.ts` para compartirla. Se actualizó esta bitácora. Cada solicitud protegida exige una sola credencial Bearer y consulta por ObjectId con proyección de los cinco campos públicos. La cuenta y el rol proceden de MongoDB. Se reutiliza la serialización de registro y login.
- **Reloj.** Se inspeccionaron el código y los tipos de Hono 4.13.26. Su helper usa `Date.now()` para los controles temporales. Se conserva `verify` con HS256 y la misma clave de firma. Mediante sus opciones se trasladaron las comprobaciones temporales al reloj inyectado. Zod estricto admite solo sub hexadecimal de 24 caracteres en minúsculas, iat y exp enteros seguros. Rechaza también nbf. Se exige la duración configurada de 3600 segundos e `iat <= ahora < exp` sin tolerancia.
- **HTTP real.** La ejecución final completó 47 comprobaciones manuales con Bun en puerto local y base aislada. Salud 200, registro 201, login y perfil 200 para ambos roles. Solo id, name, email, role y createdAt en el perfil. Se obtuvo el mismo 401 UNAUTHORIZED para cabeceras ausentes, múltiples o malformadas, firma alterada, otra clave, HS384, tiempos inválidos, claims ausentes, adicionales o de tipo o valor inválido, rol persistido desconocido y cuenta eliminada. Con tokens firmados y relojes de 2010 y 2040 se comprobó la independencia del reloj real. Se aceptaron la emisión exacta y el último milisegundo antes de exp. Se rechazó la expiración exacta.
- **Estado y errores.** El mismo token reflejó el cambio de rol en la siguiente consulta. Consulta o cuerpo indebidos dieron 400, CORS 403, ruta desconocida 404 y método incorrecto 405 con Allow GET. Al desconectar solo el cliente de prueba, una identidad firmada produjo 500 INTERNAL_ERROR y un token inválido 401. Tras reconectar se recuperó el 200.
- **Autorización aislada.** Siete comprobaciones en Hono en memoria. Visitante en ruta administrativa 401. Consumer en administrativa y admin en exclusiva de consumer recibieron 403. Cada rol accedió a su propia ruta y ambos a la compartida. Cuatro ejecuciones permitidas del handler y cero en los tres rechazos. Sin rutas de prueba en la aplicación real.
- **Incidencia y corrección.** El cliente HTTP temporal agotó la espera del cierre del socket durante el primer envío de GET con cuerpo. Se ajustó el cliente para leer la respuesta según Content-Length y se repitió la serie completa. Se verificó la identidad de cada base temporal antes de eliminarla y su ausencia tras la limpieza. MongoDB quedó activo.
- **Revisión local.** `bun run typecheck` y `git diff --check` dieron 0. `bun test` dio 1 con `No tests found!`, cero pruebas ejecutadas. Se revisaron el diff y el middleware nuevo. Solo cambios locales en backend/src y esta bitácora, sin staging, commit, push, PR ni cambios en Issues.
- **Alcance y decisión humana.** BR-02 y BR-03 se comprobaron en el perfil. Para BR-04 y BR-05 se comprobó el control por rol en aislamiento. AC-HU-03-01, 02 y 03 quedan pendientes de validación integral con admin del seed, mantenimiento de catálogo, establecimientos, precios, importación y acceso a listas por propietario. Faltan la suite formal de QA y la revisión, aprobación y posibles correcciones de Diego. No se inició HU-04.

### Repetir la consulta de perfil sin mostrar credenciales

En el ejemplo de PowerShell «Comprobación manual reproducible de HU-01» de esta bitácora, cambiar las dos apariciones de `cp_hu01_` por `cp_hu03_` y sustituir el bloque entre `await createIndexes(tables);` y el primer `} finally {` por el siguiente código. Conservar la preparación y limpieza de la base aislada. Se verificaron 201, 200, 200 y la ausencia final de la base.

```js
    const jwt = { secret: Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("hex"), expiresIn: 3600 };
    const app = createApp({ db, jwt, corsOrigin: "http://localhost:5173" });
    const body = JSON.stringify({ email, password: crypto.randomUUID() });
    const post = { method: "POST", headers: { "Content-Type": "application/json" }, body };
    const registration = await app.request("/api/auth/register", post);
    const login = await app.request("/api/auth/login", post);
    const session = await login.json();
    const me = await app.request("/api/auth/me", {
      headers: { Authorization: "Bearer " + session.token }
    });
    console.log(registration.status, login.status, me.status);
```

## 2026-12-14 · Cierre de Backend HU-03 (#6)

GitHub MCP confirmó el [PR #29](https://github.com/Diegoalevq/compareprice/pull/29) integrado en `develop`. Git identificó la integración `e784483fb1c593fa405ca0f9ccf37155fddb8f25` con `ed61390` como segundo padre. El director autorizó la publicación. AC-HU-03-01, 02 y 03 siguen pendientes de validación integral con el seed, las demás operaciones comerciales y las listas privadas. Esta intervención comprueba los permisos de categorías.

## 2026-12-14 · Backend · Gestión de categorías (#7)

- **Encargo.** OpenAI Codex (GPT-6), skill `backend`, GitHub MCP, MongoDB MCP en lectura, Git, PowerShell, Docker Compose, Bun 1.3.11 y mongodb 6.22.0. En `feat/backend-categories`, implementar las cinco operaciones de categorías del [Issue #7](https://github.com/Diegoalevq/compareprice/issues/7), confirmado abierto. Se comprobó MongoDB saludable y rs0 con primario escribible.
- **Cambios.** En `backend/src/` se crearon `routes/catalog.ts`, `services/catalog.ts`, `db/catalog.ts`, `db/transaction.ts`, `schemas/catalog.ts` y `schemas/common.ts`. Se modificaron `app.ts`, `db/collections.ts`, `middleware/input.ts`, `schemas/auth.ts`, `utils/errors.ts`, `utils/jwt.ts` y esta bitácora. Se compartieron los esquemas de nombre e id y se amplió Allow para varios métodos. Autenticación y rol antes del servicio. GET para ambos roles y escrituras solo para admin.
- **Modelo.** POST y PUT atómicos. Nombre recortado de 1 a 120 puntos Unicode, sin controles. Clave en minúsculas que conserva tildes y espacios internos. Nueva revisión en cada edición. Índice existente uq_category_name y orden binario por nameKey e id. Solo id y name en Category.
- **Borrado.** El cliente de la base abre y cierra la sesión mediante withSession. Dentro de withTransaction se leen categoría y productos, y se borra por id y revisión solo si está libre. Primario, snapshot y majority. Los productos tienen prioridad incluso con confirmación. HU-05 deberá renovar revision de la categoría destino dentro de la transacción de alta o cambio de categoría del producto.
- **Contradicción y decisión humana.** La tabla de categorías omite CONFIRM_REQUIRED y el encargo excluía exponer revision, mientras que el paso 3 de Confirm en api.md exige el impacto y la revisión actual. Diego eligió aplicar íntegramente el paso 3. Se corrigió la respuesta provisional sin detalles. Ante confirmación obsoleta de una categoría libre, solo el admin autorizado recibe 409 CONFIRM_REQUIRED con id, revision vigente, prices y branches vacíos en error.details. Se conserva la categoría. CATEGORY_IN_USE mantiene prioridad. Sin revisión en respuestas normales ni cambios en contratos.
- **Incidencias y correcciones.** El código instalado del driver declara inoperante timeoutMS de withTransaction. Se empleó un plazo monotónico de 30 segundos para iniciar reintentos, con confirmación explícita dentro del callback. El driver reintenta la transacción ante TransientTransactionError. Ante UnknownTransactionCommitResult se repite únicamente el commit y la incertidumbre persistente da 500. El plazo no interrumpe una operación de red en curso. Se corrigió un fallo inicial de estrechamiento de tipo del error capturado.
- **HTTP real.** 73 comprobaciones manuales satisfactorias en la serie final, incluidas regresiones de salud, registro, login de ambos roles y perfil. Listado vacío, creación 201, consulta y edición 200 con id estable, revisión renovada, orden binario y campos públicos exactos. Visitantes 401 en las cinco rutas. Consumer pudo consultar y recibió 403 en las tres escrituras, sin cambios. Entradas, ids, consultas y cuerpos indebidos 400, ids inexistentes 404 y métodos incorrectos 405 con Allow. Duplicados normalizados 409, dos altas concurrentes 201 y 409 con un único documento. Nombre propio permitido. Una colisión de _id comprobada por separado no se tradujo a DUPLICATE_NAME.
- **Revalidación de Confirm.** Se contrastó el contenido exacto de details con MongoDB. El visitante recibió 401 y el consumer 403 sin detalles. El administrador pudo confirmar con la revisión devuelta y obtuvo 200, seguido de 404 en la consulta. La categoría con productos siguió bloqueada incluso con revisión obsoleta.
- **Integridad.** El seguimiento de comandos comprobó la misma sesión y número de transacción en las lecturas y el borrado, snapshot y commit majority. Un producto temporal directo provocó CATEGORY_IN_USE con y sin confirmación y ambos documentos se conservaron. Borrado libre 200 seguido de 404 y ausencia del listado. Un fallo inducido tras una escritura restauró el documento por aborto. Se simularon las etiquetas transitoria y de commit incierto sobre una sesión real. Hubo dos intentos, una orden de borrado y dos llamadas a commit, con cierre de sesión. No se simuló una caída real del primario ni se agotaron los 30 segundos.
- **Estado.** AC-HU-04-01 a 03 comprobados en Backend. Se verificaron identidad y eliminación de las bases temporales. MongoDB siguió activo. `bun run typecheck` y `git diff --check` dieron 0. `bun test` dio 1 con `No tests found!` y cero pruebas automatizadas. Diff y archivos nuevos revisados, sin staging, commit, push ni PR. Pendientes la carrera entre endpoints reales de HU-04 y HU-05, Frontend, QA, revisión y aprobación de Diego.

### Reproducción local de HU-04

Desde la raíz, ejecutar `bun run typecheck`, `bun test` y `git diff --check`. Con el backend activo, `curl.exe -i http://localhost:3000/api/categories` debe dar 401 y `curl.exe -i -X PATCH http://localhost:3000/api/categories` debe dar 405.

Para probar las cinco operaciones, usar el ejemplo de PowerShell «Comprobación manual reproducible de HU-01» de esta bitácora, cambiar ambas apariciones de `cp_hu01_` por `cp_hu04_` y sustituir el bloque entre `await createIndexes(tables);` y el primer `} finally {` por el siguiente código. Conservar la preparación y la limpieza. Se verificaron 201, 200, 200, 200, 404, 200 y la ausencia final de la base.

```js
    const jwt = { secret: Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("hex"), expiresIn: 3600 };
    const app = createApp({ db, jwt, corsOrigin: "http://localhost:5173" });
    const password = crypto.randomUUID();
    const passwordHash = await Bun.password.hash(password, { algorithm: "argon2id", memoryCost: 65536, timeCost: 2 });
    await tables.users.insertOne({ email, passwordHash, name: "Fixture", role: "admin", createdAt: new Date() });
    const login = await app.request("/api/auth/login", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password })
    });
    const headers = { "Content-Type": "application/json", Authorization: "Bearer " + (await login.json()).token };
    const path = "/api/categories";
    const request = (method, url, name) => app.request(url, {
      method, headers, body: name ? JSON.stringify({ name }) : undefined
    });
    const created = await request("POST", path, "Granos");
    const item = path + "/" + (await created.json()).id;
    console.log(created.status, (await request("PUT", item, "Cereales")).status,
      (await request("GET", item)).status, (await request("DELETE", item)).status,
      (await request("GET", item)).status, (await request("GET", path)).status);
```

## 2026-12-14 · Backend · Revisión transaccional de HU-04 (#7)

- **Encargo.** OpenAI Codex (GPT-6), skill `backend`, en `feat/backend-categories`. Tras la auditoría estática favorable de ChatGPT sobre el CRUD, Diego solicitó verificar el commit explícito en `withTransaction` antes del commit de Git. Se revisaron `src/sessions.ts`, `lib/sessions.js`, `lib/mongo_client.js` y `mongodb.d.ts` del driver 6.22.0 instalado.
- **Diagnóstico.** El driver reconoce TRANSACTION_COMMITTED y retorna el resultado sin otra confirmación. En una transacción vacía, TRANSACTION_COMMITTED_EMPTY produce una segunda llamada local sin comandos al servidor. El driver admite reintentos transitorios durante 120 segundos y timeoutMS está marcado sin efecto. Antes de corregir, al vencer el plazo de la aplicación podía iniciarse otra transacción local sin ejecutar negocio. Además, convertir un 112 sin etiqueta en AppError dentro del callback tras un commit fallido provocaba un aborto de una transacción ya finalizada. MongoTransactionError ocultaba el 409 y producía 500.
- **Corrección.** Solo se ajustó `backend/src/db/transaction.ts` y esta bitácora. Se aborta si la transacción sigue activa antes de comprobar el plazo de reintento. Se devuelve el error terminal para lanzarlo fuera de withTransaction. El driver conserva el control de las repeticiones del negocio y se mantuvo el tratamiento de commit incierto. Los 30 segundos limitan el inicio de reintentos, sin cancelar operaciones de red en curso.
- **Simulación temporal.** 24 escenarios comprobados con Bun, sesiones y métodos del driver instalado, transición de estado simulada, transporte sustituido en memoria y reloj controlado. Se validaron estados HTTP, códigos públicos, conteos de inicio, negocio, commit y aborto, cero inicios tardíos y cierre de todas las sesiones. El transitorio 251 agotado dio 500 y el conflicto 112 agotado dio 409 WRITE_CONFLICT. La incertidumbre seguida de error fatal, transitorio o 112 dio 500 sin repetir negocio. Se preservó CATEGORY_IN_USE. Sin pruebas permanentes ni espera real de 30 segundos.
- **Regresión.** Se repitieron satisfactoriamente las 73 comprobaciones HTTP de HU-04 en una base temporal con rs0, incluido borrado libre con un único comando de commit, CATEGORY_IN_USE prioritario y CONFIRM_REQUIRED con detalles exactos. Se comprobó la reversión al forzar un aborto y, con etiquetas simuladas, dos intentos, un borrado y dos llamadas a commit. Se verificó la identidad y retirada de la base. MongoDB MCP solo mostró admin, config y local. No se provocó una avería real de red.
- **Validación y decisión humana.** `bun run typecheck` y `git diff --check` dieron 0. `bun test` dio 1, `No tests found!`, cero pruebas automatizadas. El director aún debe revisar la corrección y autorizar el commit. Sin staging, commit, push, PR ni cambios en Issues. HU-05 pendiente.

## 2026-12-14 · Cierre de Backend HU-04 (#7)

GitHub MCP confirmó el [PR #30](https://github.com/Diegoalevq/compareprice/pull/30) integrado en `develop`. Git confirmó la integración `89c7e4486ae6e1aa1f07624de170fcf328f56df2` y el commit del agente `a0d6bcf` como segundo padre. El director comunicó su revisión y autorizó la publicación.

## 2026-12-14 · Backend · Mantenimiento de productos (#8)

- **Encargo y herramientas.** OpenAI Codex (GPT-6), skill `backend`, Git, GitHub MCP, MongoDB MCP en lectura, PowerShell, Bun y MongoDB rs0. Implementar las cinco operaciones de productos en `feat/backend-products`, incluidos los filtros compartidos con HU-06, y comprobar las carreras con categorías. El [Issue #8](https://github.com/Diegoalevq/compareprice/issues/8) sigue abierto para Frontend y QA.
- **Cambios.** Nuevos `backend/src/db/products.ts` y `backend/src/services/products.ts`. En `backend/src/` se modificaron `app.ts`, `db/catalog.ts`, `db/collections.ts`, `routes/catalog.ts`, `schemas/catalog.ts` y `utils/errors.ts`. Se actualizó esta bitácora. Se compartieron la validación de ids y Confirm, los errores de escritura de catálogo y el impacto de borrado. Se preservan las etiquetas transitorias del driver. Sin cambios en transaction.ts ni índices nuevos.
- **Validación y permisos.** BR-03 a BR-07, BR-09 y BR-10. Ambos roles pueden consultar y solo admin escribe. Se comprobó el nombre normalizado global, los límites Unicode, los delimitadores de marca y unidad, sufijo literal y espacio seguido de cifra, incluida la versión anterior. DUPLICATE_NAME tiene prioridad. Búsqueda literal, intersección con categoría, orden binario y respuestas públicas. PUT reemplaza el documento conservando id, renueva revision y retira los metadatos omitidos.
- **Persistencia.** POST y reasignación renuevan primero la categoría destino dentro de la transacción. La edición sin reasignación usa reemplazo atómico condicionado por id, categoría y revisión. La reasignación relee el producto en cada intento y rechaza una revisión distinta de la original. DELETE prioriza el bloqueo por listas. El impacto incluye todo el historial en orden de fecha descendente e ids ascendentes. Con confirmación vigente se elimina por id y revisión, se renueva cada tienda afectada una vez por id ascendente y se eliminan los precios en la misma sesión.
- **HTTP real.** Cuatro series temporales independientes de 74, 20, 51 y 30 respuestas HTTP verificadas, con preparación y regresiones repetidas incluidas. Se comprobaron AC-HU-05-01 a 04 en Backend. Autenticación, perfil y categorías, incluido CONFIRM_REQUIRED, pasaron la regresión. Visitantes 401, consumer en escrituras 403 sin mutaciones, entradas inválidas 400, referencias inexistentes 404 y métodos incorrectos 405 con Allow. Alta duplicada concurrente 201/409. Se sincronizó además una colisión entre categorías distintas después de validar los nombres y antes de insertar. El índice dejó un único producto y se restituyó la revisión de la categoría perdedora.
- **Carreras reales de categorías y productos.** Se pausó temporalmente una operación del driver en memoria mientras se completaba la solicitud HTTP competidora. Si ganó POST o PUT se observó 201 o 200 y DELETE 409 CATEGORY_IN_USE. Si ganó DELETE se observó 200 y POST o PUT 404. En tres carreras paralelas adicionales por método ganó POST tres veces y PUT dos veces. En la restante ganó el borrado. Se revisaron las referencias tras cada carrera sin detectar huérfanos. En dos ediciones concurrentes adicionales, una sin cambio de categoría y otra con reasignación, el PUT atrasado recibió 409 WRITE_CONFLICT. Se conservó el cambio ganador y se revirtió la revisión del destino perdedor.
- **Cascada y aborto.** Se usaron fixtures directas de lista, tres precios y tres tiendas. PRODUCT_IN_LIST bloqueó incluso con confirmación vigente u obsoleta sin revelar detalles. Se compararon los documentos antes y después del bloqueo, la cancelación y la confirmación obsoleta. Se indujo un fallo antes de borrar los precios, tras eliminar el producto y renovar dos tiendas. Se obtuvo 500 y se recuperaron todos los documentos y revisiones. El borrado confirmado retiró los tres precios y el producto, renovó dos tiendas en orden y conservó la ajena. Se verificó una sesión y transacción comunes en el seguimiento de comandos.
- **Incidencias y estado.** Las colisiones y el fallo inducido produjeron los resultados previstos. Sin defectos observados que exigieran correcciones adicionales. Se comprobó identidad y retirada de cada base temporal. MongoDB quedó activo. `bun run typecheck` y `git diff --check` dieron 0. `bun test` dio 1 con `No tests found!`, cero pruebas automatizadas. Las series manuales no sustituyen la suite de QA. Pendientes las carreras con endpoints reales de precios y listas en HU-09 y HU-15, Frontend, QA y la revisión y aprobación de Diego. Sin staging, commit, push, PR ni cambios en Issues.

### Reproducción local de HU-05

Desde la raíz ejecutar `bun run typecheck`, `bun test` y `git diff --check`. Con la API activa, `curl.exe -i http://localhost:3000/api/products` devuelve 401 sin sesión y `curl.exe -i -X PATCH http://localhost:3000/api/products` devuelve 405.

Para comprobar el CRUD en aislamiento, preparar el ejemplo de «Reproducción local de HU-04» con el prefijo `cp_hu05_` en nombre y validación. En el bloque JavaScript de HU-04 conservar hasta la definición de `request` inclusive y sustituir desde `const created` hasta el primer `} finally {` por lo siguiente. Conservar la limpieza del ejemplo. Se verificaron 201, 200, 200, 200, 200, 404, 200 y la ausencia final de la base.

```js
    const category = await request("POST", path, "Granos");
    const categoryId = (await category.json()).id;
    const products = "/api/products";
    const save = (method, url, name) => app.request(url, {
      method, headers, body: JSON.stringify({ name, categoryId })
    });
    const created = await save("POST", products, "Arroz Sol 1 kg");
    const item = products + "/" + (await created.json()).id;
    console.log(created.status, (await save("PUT", item, "Arroz Sol 2 kg")).status,
      (await request("GET", item)).status,
      (await request("GET", products + "?q=sol&categoryId=" + categoryId)).status,
      (await request("DELETE", item)).status, (await request("GET", item)).status,
      (await request("DELETE", path + "/" + categoryId)).status);
```

## 2026-12-14 · Cierre de Backend HU-05 (#8)

GitHub MCP confirmó el [PR #31](https://github.com/Diegoalevq/compareprice/pull/31) integrado en `develop`. Git verificó la integración `4b4b29005b203c3da98b5b052f4bffcc97574c8d` con el commit del agente `f52210d` como segundo padre. El director autorizó la publicación. El Issue #8 sigue abierto para Frontend y QA.

## 2026-12-14 · Backend · Consulta del catálogo (#9)

- **Encargo.** OpenAI Codex (GPT-6), skill `backend`, GitHub MCP, MongoDB MCP de lectura, PowerShell, Git, Bun y MongoDB rs0. Verificar BR-05, BR-06 y BR-07 en `feat/backend-catalog-query` para el [Issue #9](https://github.com/Diegoalevq/compareprice/issues/9). Se reutilizaron los GET de colección y detalle de categorías y productos de HU-04 y HU-05.
- **Decisión técnica.** La auditoría de HU-05 señaló que `q` se define como string y admitía controles. Se reprodujo la aceptación previa de U+0000, U+0009, U+000A y U+0085. Como medida de robustez solicitada se añadió únicamente `.regex(/^\P{Cc}*$/u)` antes de `trim()` en `backend/src/schemas/catalog.ts`. Se conservan el vacío, los espacios ordinarios, el máximo de 180 puntos tras recortar y la consulta literal con includes. Solo se modificaron ese archivo y esta bitácora.
- **AC-HU-06-01.** Un consumer autenticado encontró Arroz blanco y Pan blanco al buscar BLANCO. La categoría de arroz por sí sola y combinada con BLANCO devolvió únicamente Arroz blanco.
- **AC-HU-06-02.** Sin coincidencias se obtuvo 200 con un array vacío. Al quitar ambos filtros se recuperaron los dos productos. El aviso visual y la interacción con los controles quedan pendientes de Frontend.
- **Verificación.** En la ejecución final se validaron 58 respuestas HTTP, 46 consultas de catálogo y 12 solicitudes de preparación y regresión. Listados y detalles para ambos roles, visitantes 401, subcadenas, mayúsculas, tildes, espacios, metacaracteres literales, intersección, categorías vacías e inexistentes, límites de 180 y 181 puntos Unicode y respuestas públicas sin campos internos. Trece consultas inválidas dieron 400 INVALID_INPUT, incluidas las de controles codificados, parámetros repetidos o desconocidos e id inválido. Por separado se verificó el rechazo de los 65 caracteres Cc en el esquema.
- **Incidencias.** El comprobador temporal mezclaba eventos de transacción y ordenación y serializaba directamente el Map de ordenación del driver. Se corrigió en memoria y se repitió la serie. Se comprobó el orden binario de los resultados y el envío de nameKey e _id ascendentes para ambas colecciones. Los índices únicos impiden crear empates válidos de nameKey. Se verificaron la ausencia de mutaciones durante las consultas y la eliminación de las bases temporales tras validar su identidad. MongoDB MCP devolvió solo admin, config y local.
- **Estado.** `bun run typecheck` y `git diff --check` dieron 0. `bun test` dio 1 con `No tests found!`, cero pruebas automatizadas. `git status --short` mostró solo los dos archivos autorizados sin staging. El Issue #9 sigue abierto para Frontend y QA. Revisión y aprobación de Diego pendientes. Sin commit, push, PR ni cambios en Issues.

## 2026-12-14 · Cierre de Backend HU-06 (#9)

GitHub MCP confirmó la integración del [PR #32](https://github.com/Diegoalevq/compareprice/pull/32) en `develop`. El commit `d18850bfe6767e14dfe20119fc743fed2b573966` es el segundo padre de `8e22c3c1f6bf32007b70b625bf98277d8d9355af`, verificado con Git y coincidente con develop remoto y la base de HU-07. Quedan Frontend y QA.

## 2026-12-14 · Backend · Supermercados y sucursales (#10)

- **Encargo.** OpenAI Codex (GPT-6), skill backend, GitHub MCP, MongoDB MCP de lectura, PowerShell, Git, Bun y MongoDB rs0. Implementar los cinco endpoints de supermercados del [Issue #10](https://github.com/Diegoalevq/compareprice/issues/10) en `feat/backend-stores` según BR-03, BR-04, BR-05, BR-08 y BR-10.
- **Cambios.** GET de colección y detalle para ambos roles, POST, PUT y DELETE solo para admin. Zod estricto, texto Unicode sin controles, nombres de hasta 120 puntos y dirección de hasta 240. Se conserva el orden de hasta 1000 sucursales embebidas. El índice existente uq_store_name garantiza unicidad tras trim y minúsculas. Se comparten validación de texto, id, confirmación y serialización de precios. Sin cambios a contratos ni a transaction.ts.
- **AC-HU-07-01 y 02.** Alta sin sucursales, incorporación y edición de ambos nombres con ids estables. PUT reemplaza el array, conserva los ids presentes una vez, genera los nuevos y retira los omitidos. El listado binario y el detalle devolvieron la revisión pública sin nameKey. Se conservaron datos ante blancos, duplicados, ids ajenos o repetidos y tienda inexistente.
- **AC-HU-07-03 y 04.** Retirar una de dos sucursales conservó la otra y el precio. Se verificaron advertencias con sucursales, precios y ambos, historial completo ordenado, cancelación sin cambios y revisión obsoleta incluso sin dependencias. La confirmación vigente eliminó tienda y precios. El seguimiento de comandos mostró una sesión y transacción con snapshot y majority, una renovación por producto distinto en orden ascendente antes de borrar la tienda y finalmente los precios. HU-05 también escribió producto antes de tiendas ordenadas. Se conservó el producto ajeno. Al inducir un fallo tras borrar la tienda y antes de borrar precios se obtuvo 500 y se comprobó la igualdad de documentos y revisiones con la instantánea anterior.
- **Concurrencia.** Dos altas equivalentes dieron 201 y 409 DUPLICATE_NAME. Dos PUT con la misma revisión conservaron la edición ganadora y devolvieron 409 WRITE_CONFLICT al perdedor. Se intercalaron solicitudes HTTP reales pausando temporalmente una escritura en memoria. Si gana PUT, DELETE relee el impacto y responde 409 CONFIRM_REQUIRED sin renovar productos. Si gana DELETE, el reemplazo condicionado por id y revisión falla y PUT devuelve 404. Se hicieron además cinco carreras sin pausas.
- **Evidencia.** 165 respuestas HTTP verificadas en tres series finales, 95 de CRUD, permisos y límites, 30 de integridad y regresiones, 40 de concurrencia. Incluyen preparación y comprobaciones repetidas de salud, registro, login, perfil y categorías. Se verificaron productos y filtros HU-06. Las primeras ejecuciones del comprobador temporal tuvieron una constante usada antes de inicializarse y una solicitud GET con cuerpo sin autenticación. Se corrigió el comprobador en memoria y se repitió la serie. Se verificaron nombre, colecciones e identidad de los datos antes de eliminar cada base temporal. MongoDB MCP mostró después únicamente admin, config y local.
- **Validación y pendientes.** Typecheck y git diff --check dieron 0. Bun Test dio 1 con `No tests found!`, cero pruebas automatizadas. Git status mostró cinco archivos nuevos y seis modificados sin staging. Precios preparados directamente como fixtures. Quedan las carreras con endpoints reales de precios para HU-09, Frontend, QA y aprobación de Diego. Sin commit, push, PR ni modificación de Issues.

### Reproducción parcial de HU-07

Desde la raíz, con una API de prueba aislada, URL de colección en STORE_URL y autorización administrativa temporal en ADMIN_TOKEN. El ejemplo Bash usa jq y reproduce alta, edición, advertencia 409 y confirmación sobre la tienda recién creada. Las simulaciones de fallo y las pausas del driver se ejecutaron solo en memoria.

```bash
(cd backend && bun run typecheck)
bun test
git diff --check
git status --short

api() { curl -sS -H "Authorization: Bearer $ADMIN_TOKEN" -H 'Content-Type: application/json' "$@"; }
api "$STORE_URL"
s=$(api -X POST "$STORE_URL" -d "$(jq -nc --arg name "Prueba $(date +%s)" '{name:$name}')")
id=$(jq -er '.id' <<<"$s") || exit 1
url="$STORE_URL/$id"
body=$(jq -c '{name,revision,branches:[{name:"Centro",address:"Via 1"}]}' <<<"$s")
updated=$(api -X PUT "$url" -d "$body")
api "$url"
api -X DELETE "$url"
rev=$(jq -er '.revision' <<<"$updated") || exit 1
api -X DELETE "$url?confirm=true&revision=$rev"
```

## 2026-12-14 · Cierre Backend HU-07 (#10)

GitHub MCP confirmó la integración del [PR #33](https://github.com/Diegoalevq/compareprice/pull/33) en develop. Git confirmó que el commit del agente `1b2159506a3c1f740da791a1b04637c568d276bf` es el segundo padre de `47304e801f35d3f5d2e2e96f84738b9d9774c766`, coincidente con develop remoto y la base de esta rama.

## 2026-12-14 · Backend · Consulta de establecimientos (#11)

- **Encargo.** Verificar BR-05 y BR-08 en `feat/backend-store-query` para el [Issue #11](https://github.com/Diegoalevq/compareprice/issues/11). OpenAI Codex (GPT-6), skill backend, GitHub MCP, MongoDB MCP de lectura, Git, PowerShell, Docker y Bun. Se reutilizaron GET /api/stores y GET /api/stores/:id de HU-07. Solo cambió esta bitácora.
- **AC-HU-08-01.** Consumer y admin obtuvieron Bravo, zeta y Águila en orden binario. Se cotejaron ids, revisiones y sucursales con MongoDB. Águila conservó Zona y Alameda en ese orden, zeta solo Centro. Store expuso exclusivamente id, name, revision y branches. Branch solo id, name y address. Insertar un precio de supermercado directamente en la base aislada no alteró el listado. Los detalles tampoco incluyeron precios ni campos internos.
- **AC-HU-08-02.** Bravo apareció en el listado y su detalle devolvió 200 con branches vacío para ambos roles. El aviso visual queda para Frontend.
- **Evidencia.** 33 respuestas HTTP verificadas en la serie final. Diez de preparación y regresión (salud, registro, dos login, perfil, categoría, producto y tres altas de supermercados), diez GET exitosos (cuatro listados incluido el vacío y seis detalles), dos 401 de visitantes, cuatro 400 por consultas desconocidas o repetidas, dos 400 por cuerpos GET, un 400 por id inválido, un 404 por id inexistente y tres 403 para POST, PUT y DELETE de consumer. El admin se preparó directamente en la base temporal porque el registro público solo crea consumidores. Las instantáneas de catálogo, precios y listas coincidieron antes y después de las consultas y rechazos.
- **Incidencia.** El monitor inicial contó también las lecturas de las instantáneas. Se corrigió en memoria y se repitió la serie. Se verificó en los cuatro listados la colación simple y el orden ascendente por nameKey y _id. El índice único impide empates reales. Ambas bases temporales se eliminaron tras verificar su identidad. MongoDB rs0 permaneció activo.
- **Estado.** Typecheck y git diff --check dieron 0. Bun Test dio 1 con `No tests found!` y cero pruebas automatizadas. Git status --short mostró únicamente specs/ai-log.md sin staging. Pendientes aprobación de Diego, Frontend y QA. Los Issues #10 y #11 siguen abiertos.

### Reproducción parcial en PowerShell

Desde la raíz con la URL de colección en STORE_URL y tokens temporales configurados en privado para una API aislada con las tres tiendas preparadas.

```powershell
Push-Location backend
try { bun run typecheck } finally { Pop-Location }
bun test
git diff --check
git status --short
$url = $env:STORE_URL
foreach ($token in @($env:CONSUMER_TOKEN, $env:ADMIN_TOKEN)) {
    $headers = @{ Authorization = "Bearer $token" }
    $stores = Invoke-RestMethod -Uri $url -Headers $headers
    $stores | ConvertTo-Json -Depth 5
    foreach ($store in $stores) {
        Invoke-RestMethod -Uri "$url/$($store.id)" -Headers $headers | ConvertTo-Json -Depth 5
    }
}
```

## 2026-12-14 · Cierre Backend HU-08 (#11)

GitHub MCP confirmó la integración del [PR #34](https://github.com/Diegoalevq/compareprice/pull/34) en develop. El commit del agente `0932962070d407e9f2dc22cc615e35d9dff83d85` es el segundo padre de `c4785fd2e1d43979585212b652c66ca3b988c23a`, verificado con Git y coincidente con develop remoto y el inicio de HU-09.

## 2026-12-14 · Backend · Mantenimiento manual de precios (#12)

- **Encargo.** OpenAI Codex (GPT-6), skill backend, GitHub MCP, MongoDB MCP de lectura, PowerShell, Git, Docker, Bun y driver mongodb 6.22.0. Implementar en `feat/backend-prices` el [Issue #12](https://github.com/Diegoalevq/compareprice/issues/12) según BR-03, BR-04, BR-08 y BR-11 a BR-15. Dependencias HU-05 y HU-07.
- **Alcance.** GET y POST en `/api/prices`, PUT y DELETE en `/api/prices/:id`, solo para admin. Rutas, esquemas, persistencia, servicio y calendario separados. Se mantuvo serializePrice para las cascadas. Sin cambios en contratos, índices, dependencias ni rutas de importación, historial, comparación o dashboard.
- **Validación.** Zod 4 estricto, centavos enteros de 1 a 100000000 sin coerción. Se comprobó el tipo BSON int. Día ISO de calendario real con exclusión de 0000. Se obtiene hoy con Intl.DateTimeFormat, America/Panama y el reloj inyectado una vez antes del bucle transaccional del POST. Se conserva el texto de cuatro cifras de año. Se admiten extremos futuros en consultas. GET aplica la intersección de ids y extremos inclusivos, distingue INVALID_INPUT de INVALID_RANGE y ordena por fecha descendente, producto y tienda ascendentes.
- **Escrituras.** Cada intento usa la misma sesión y operaciones secuenciales. PUT y DELETE releen primero la observación. Se actualizan revisiones de producto y tienda, en ese orden, antes del precio. POST usa findOneAndUpdate por producto, tienda y día con upsert y retorno posterior. MongoDB genera el id en la inserción. lastErrorObject.updatedExisting distingue 201 de 200. Solo se asigna priceCents, incluso con importe idéntico. PUT conserva la clave y DELETE retira solo el id indicado. Se comprobó el orden con monitorización de comandos, snapshot y majority.
- **AC-HU-09-01 y 02.** Se persistió un único registro de 215 centavos con las referencias correctas. Se rechazaron cero, negativos, fracciones, exceso, cadenas, nulos, campos adicionales, fechas futuras o inexistentes y referencias inválidas, incluida una sucursal como tienda. Los datos y revisiones se conservaron.
- **AC-HU-09-03 y 04.** Con una observación anterior de 180 se sustituyeron 215 por 230 con respuesta 200 e id estable. Tras corregir el importe por PUT y eliminar el registro más reciente se comprobó por listado y consulta directa del máximo hasta hoy que seguía vigente el anterior de 180. No se persisten valores derivados.

### Evidencia HTTP en rs0

Las cinco series finales verificaron 299 respuestas HTTP. Incluyen preparación y regresiones repetidas. Las pausas y fallos inducidos se aplicaron en memoria al proceso de comprobación.

| Serie | Respuestas | Evidencia |
|---|---:|---|
| Aceptación, límites y calendario | 68 | Importes extremos, BSON int, día bisiesto y paso de 04:59:59.500 a 05:00:00 UTC del 1 de marzo de 2040, PUT con campos de clave, renovación de ambos padres, PUT de tienda obsoleto con 409 y rollback de alta y sustitución |
| Filtros, autorización y regresiones | 68 | Listado vacío, intersección, orden, rangos abiertos, futuros e invertidos, ids sin coincidencias, cuerpos y parámetros indebidos, 401 y 403 en los cuatro endpoints, 404, 405 y Allow. Salud, autenticación, consultas de categorías, productos y tiendas, CATEGORY_IN_USE, PRODUCT_IN_LIST y conservación de listas y sucursales |
| Escrituras concurrentes e índice único | 36 | Seis pares POST simultáneos sin pausas, cada uno con 201 y 200, un id y un documento con el último importe confirmado. POST frente a PUT con ambos órdenes de resolución. Colisiones inducidas en el índice real |
| Carreras con padres | 101 | Doce intercalados HTTP controlados entre POST, PUT o DELETE de precio y la cascada confirmada de producto o tienda, en ambos órdenes |
| Regresiones adicionales | 26 | Fallos tras actualizar ambos padres, corregir y borrar precios, reloj durante reintento, colisión de _id, confirmaciones obsoletas de categoría y tienda, retirada de sucursales y cascada |

- **Carreras.** Se pausó la primera escritura de producto de la operación que debía perder. Si ganó la cascada, la operación de precio devolvió 404 y se renovó el padre superviviente. Si ganó el precio, la baja abortó el intento en conflicto y devolvió 409 CONFIRM_REQUIRED con revisión, historial y sucursales actuales. Repetir la confirmación antigua conservó la instantánea. Cero precios huérfanos detectados.
- **Colisiones inducidas.** En lugar del upsert se forzó temporalmente un insert duplicado dentro de la sesión. MongoDB devolvió 11000 con el patrón real de uq_product_store_date. Una colisión seguida del upsert dio 200 con el mismo id. Dos dieron 409 WRITE_CONFLICT sin cambios. Una colisión de _id dio 500 sin reintento. En un reintento que cruzó medianoche se registró una sola evaluación del día comercial.
- **Rollback.** Se compararon instantáneas de categorías, productos, tiendas, precios y listas con sus revisiones. Se conservó la primera revisión al fallar la referencia de tienda y se restauró el estado original ante fallos inducidos después de las escrituras de padres y de precio.
- **Calendario directo.** 10003 comprobaciones satisfactorias fuera de HTTP. Se contrastó el 29 de febrero de cada año del 0001 al 9999 con la regla gregoriana y se verificaron cuatro instantes de reloj, incluidos los años extremos.

### Reintentos y regresiones de transaction.ts

El driver instalado deja que withTransaction repita el callback al propagar un MongoError transitorio. El 11000 específico no garantiza esa etiqueta. Se agregó un predicado opcional solo al POST. Comprueba el código y el patrón compuesto exacto. Antes del commit se aborta la transacción en colisión y, solo la primera vez dentro del plazo, se añade la etiqueta transitoria al error para delegar al driver el nuevo intento. No se reinicia el reloj. El límite de 30 segundos controla el inicio de reintentos y no cancela operaciones de red en curso. El manejo de commit incierto permanece intacto.

**Simulación determinista.** 36 de 36 escenarios satisfactorios, 36 sesiones cerradas y cero inicios tardíos observados. Se usaron withSession y withTransaction reales con reloj, errores y resultado de commit simulados sin red. Se cubrieron una y dos colisiones, agotamiento antes y durante aborto, transitorios antes y después, presupuesto compartido, índices distintos, predicado ausente, conflicto 112 durante trabajo y commit, errores de negocio y fallos inesperados. Tras incertidumbre solo se repitió el commit, incluso ante un error transitorio posterior. La incertidumbre persistente dio 500. No se provocó una caída real del primario.

**Diff exacto** obtenido con `git diff -U0 -- backend/src/db/transaction.ts`.

```diff
diff --git a/backend/src/db/transaction.ts b/backend/src/db/transaction.ts
index df8009c..c36aed7 100644
--- a/backend/src/db/transaction.ts
+++ b/backend/src/db/transaction.ts
@@ -26 +26,5 @@ async function commit(session: ClientSession, deadline: number) {
-export async function runTransaction<T>(client: MongoClient, work: (session: ClientSession) => Promise<T>) {
+export async function runTransaction<T>(
+  client: MongoClient,
+  work: (session: ClientSession) => Promise<T>,
+  isCollision?: (error: MongoServerError) => boolean,
+) {
@@ -28,0 +33 @@ export async function runTransaction<T>(client: MongoClient, work: (session: Cli
+  let retriedCollision = false;
@@ -30,0 +36 @@ export async function runTransaction<T>(client: MongoClient, work: (session: Cli
+    let committing = false;
@@ -32,0 +39 @@ export async function runTransaction<T>(client: MongoClient, work: (session: Cli
+      committing = true;
@@ -36,0 +44,10 @@ export async function runTransaction<T>(client: MongoClient, work: (session: Cli
+      if (!committing && error instanceof MongoServerError && isCollision?.(error)) {
+        await session.abortTransaction();
+        if (retriedCollision || performance.now() >= deadline) {
+          return { error: new AppError("WRITE_CONFLICT") };
+        }
+        // Tras el aborto, delegar al mismo bucle del driver un único reintento por colisión.
+        retriedCollision = true;
+        error.addErrorLabel("TransientTransactionError");
+        throw error;
+      }
```

### Reproducción parcial en PowerShell

Desde la raíz, usar exclusivamente una API aislada, un producto y una tienda de prueba sin precios. Configurar en privado PRICE_URL con la URL de la colección, PRODUCT_ID, STORE_ID y ADMIN_TOKEN. El ejemplo escribe dos fechas y retira ambas al finalizar. No reproduce las pausas ni la inyección de fallos.

```powershell
Push-Location backend
try { bun run typecheck } finally { Pop-Location }
bun test
git diff --check
git status --short

$url = $env:PRICE_URL
$headers = @{ Authorization = "Bearer $env:ADMIN_TOKEN" }
$params = @{ Headers = $headers; ContentType = 'application/json'; ErrorAction = 'Stop'; UseBasicParsing = $true }
$pair = "${url}?productId=$env:PRODUCT_ID&storeId=$env:STORE_ID"
$existing = Invoke-WebRequest @params -Uri $pair
if ($existing.Content.Trim() -ne '[]') { throw 'El par debe estar vacío' }
$today = [TimeZoneInfo]::ConvertTimeBySystemTimeZoneId([DateTime]::UtcNow, 'SA Pacific Standard Time')
function Send-PriceObservation([datetime]$Date, [int]$Cents) {
    $body = @{ productId = $env:PRODUCT_ID; storeId = $env:STORE_ID
               date = $Date.ToString('yyyy-MM-dd'); priceCents = $Cents } | ConvertTo-Json
    $response = Invoke-WebRequest @params -Uri $url -Method Post -Body $body
    $response.StatusCode
    $response.Content | ConvertFrom-Json
}
$status, $first = Send-PriceObservation $today 215
if ($status -ne 201) { throw 'Alta inesperada' }
$status, $older = Send-PriceObservation ($today.AddDays(-1)) 180
if ($status -ne 201) { throw 'Alta anterior inesperada' }
$status, $replacement = Send-PriceObservation $today 230
if ($status -ne 200 -or $replacement.id -ne $first.id) { throw 'Sustitución inesperada' }
Invoke-RestMethod -Headers $headers -Uri $pair
Invoke-RestMethod -Headers $headers -Uri "$url/$($first.id)" -Method Put -ContentType 'application/json' -Body '{"priceCents":240}'
Invoke-RestMethod -Headers $headers -Uri "$url/$($first.id)" -Method Delete
Invoke-RestMethod -Headers $headers -Uri $pair
Invoke-RestMethod -Headers $headers -Uri "$url/$($older.id)" -Method Delete
```

- **Incidencias.** Se añadió una comprobación de las partes de Intl tras el diagnóstico del compilador. El monitor temporal confundió el campo update de findAndModify con un comando update. Se corrigió en memoria. El primer simulador usó el estado de una transacción vacía y asignó una etiqueta transitoria por sufijo a un caso de otro índice. Se corrigieron el estado simulado de commit con operaciones y las etiquetas explícitas antes de repetir las series.
- **Validación.** Typecheck y git diff --check dieron 0. Bun Test dio 1 con `No tests found!`, cero pruebas automatizadas ejecutadas. Git status --short mostró cuatro archivos nuevos y cinco modificados sin staging. Se comprobó la identidad de cada base temporal antes de eliminarla. MongoDB MCP devolvió solo admin, config y local. Las verificaciones temporales no constituyen la suite formal de QA.
- **Decisión humana.** Pendientes revisión y aprobación de Diego, integración Frontend y QA. Sin staging, commit, push, PR, cambios de Issues ni avance a HU-10.

### 2026-12-14 · Auditoría puntual de HU-09 (#12)

- **Encargo.** Backend, OpenAI Codex (GPT-6), skill backend, GitHub MCP y MongoDB MCP de lectura, Git, Bun y PowerShell. Tras la revisión estática favorable de ChatGPT, auditar la extensión opcional de runTransaction en feat/backend-prices. Se revisaron src/sessions.ts, src/transactions.ts y la ejecución de lib/sessions.js del driver mongodb 6.22.0 local.
- **A y B.** Se indujo un insert duplicado del índice compuesto en lugar del upsert tras renovar padres en rs0. Al recibir 11000, inTransaction() seguía activo localmente. El servidor respondió 251 NoSuchTransaction al aborto. El driver ignoró ese error y dejó el estado TRANSACTION_ABORTED. withTransaction solo aborta automáticamente un MongoError en estado inicial o en curso. Tras el aborto explícito, propagar el mismo error con TransientTransactionError activa su bucle y la siguiente transacción usa otro número. El contador de la aplicación y el plazo original sobreviven al cambio de intento.
- **C.** Nueve casos nuevos con abortTransaction y withSession reales y ejecución del comando simulada, todos satisfactorios. Un fallo ordinario se ignora. Un fallo de escritura reintentable permite un segundo envío de aborto. Se comprobó tanto éxito como fallo del segundo envío. MongoRuntimeError se propaga en cualquiera de los dos. MongoOperationTimeoutError se ignora por defecto y se propaga con la opción interna throwTimeout en ambos envíos. Las nueve sesiones se cerraron. El finally marca aborto local incluso en esos fallos. El estado local por sí solo no certifica recepción remota. El 11000 observado invalidó el intento antes de cualquier commit. Sin transacción, tras abortar o tras commit, las llamadas de aborto indebidas lanzan MongoTransactionError. En STARTING_TRANSACTION el aborto es local.
- **D a F.** Una colisión seguida del upsert devolvió 200 con el mismo id. Dos colisiones devolvieron 409, también al intercalar un 112 transitorio simulado entre dos colisiones reales. Vencimiento antes o durante el aborto produjo 409 sin nuevo inicio. Se contrastaron instantáneas tras los rechazos.
- **G. Defecto y corrección.** Con reloj simulado y HTTP real, al autorizar el reintento a los 29999 ms y avanzar a 30000 antes del siguiente startTransaction, se obtuvo 500 en vez de 409 por contención agotada. El control de entrada perdía la causa del reintento. Se distingue una colisión pendiente de un reintento ya admitido. Ahora devuelve 409 WRITE_CONFLICT en esa ventana. Tanto antes como después hubo dos inicios locales, dos entradas al callback y un único inicio de negocio con un solo primer comando de transacción. El segundo intento se abortó localmente. El driver inicia localmente antes de invocar el callback y marca startTransaction en el primer comando.
- **Límite distinto.** Si la segunda ejecución de negocio se admite a los 29999 ms y el reloj avanza antes de enviar el primer comando, este puede enviarse a los 30000 ms. Se observó 500 al agotarse el plazo antes del commit, aborto y conservación de la instantánea. El plazo no interrumpe trabajo admitido ni operaciones en curso.
- **H a J.** Se reejecutaron las mismas 36 simulaciones antes y después de la corrección, 36/36 en cada pasada, con cierre de todas las sesiones. Incluyen _id y otros patrones sin reintento especial, commit incierto seguido de colisión o transitorio sin repetir negocio, y consumidores sin predicado. commitTransaction puede reintentar internamente un fallo reintentable. El estado local TRANSACTION_COMMITTED tras enviar el commit no resuelve la incertidumbre. El componente conserva el reintento exclusivo de commit. No se indujo caída real del primario.
- **Recuentos.** 17 respuestas HTTP en la reproducción inicial, 23 tras el cambio y 12 en el ensayo separado del envío tardío, con preparación repetida. Incluyen alta, sustitución, colisiones, rollback, CATEGORY_IN_USE, PRODUCT_IN_LIST, confirmación obsoleta y cascada de tienda. No se repitieron las 299 respuestas de la verificación original. Se eliminaron las tres bases temporales previa verificación de identidad. MongoDB MCP mostró solo admin, config y local.
- **Validación.** Typecheck y git diff --check dieron 0. Bun Test dio 1 con `No tests found!`, cero pruebas automatizadas. Solo cambiaron transaction.ts y esta bitácora durante la auditoría. Se conserva el diff histórico previo. Pendientes revisión y aprobación de Diego. Sin staging, commit, push, PR ni cambios de Issues.

Diff incremental de transaction.ts entre los blobs `c36aed7` y `f38337e` con cero líneas de contexto.

```diff
--- a/backend/src/db/transaction.ts
+++ b/backend/src/db/transaction.ts
@@ -33 +33 @@ export async function runTransaction<T>(
-  let retriedCollision = false;
+  let collision: "none" | "pending" | "retried" = "none";
@@ -35 +35,5 @@ export async function runTransaction<T>(
-    if (performance.now() >= deadline) throw new AppError("INTERNAL_ERROR");
+    // El driver puede iniciar localmente otro intento entre la decisión y este callback.
+    if (performance.now() >= deadline) {
+      throw new AppError(collision === "pending" ? "WRITE_CONFLICT" : "INTERNAL_ERROR");
+    }
+    if (collision === "pending") collision = "retried";
@@ -46 +50 @@ export async function runTransaction<T>(
-        if (retriedCollision || performance.now() >= deadline) {
+        if (collision === "retried" || performance.now() >= deadline) {
@@ -50 +54 @@ export async function runTransaction<T>(
-        retriedCollision = true;
+        collision = "pending";
```

## 2026-12-14 · Cierre Backend HU-09 (#12)

GitHub MCP confirmó la integración del [PR #35](https://github.com/Diegoalevq/compareprice/pull/35) en develop. Git confirmó que el commit del agente `f473ae9248aaf9dd3f4ef79739fa00972474094e` es el segundo padre de `7f937b2d9d900ad5af73347099a18eebbb5831e3`, coincidente con develop remoto y la base de HU-10.

## 2026-12-14 · Backend · Importación CSV (#13)

- **Encargo.** Implementar exclusivamente POST /api/prices/import en `feat/backend-csv-import` para el [Issue #13](https://github.com/Diegoalevq/compareprice/issues/13). BR-03, BR-04, BR-06, BR-08, BR-11 a BR-13 y BR-29 a BR-33. Backend, OpenAI Codex (GPT-6), skill backend, GitHub MCP, MongoDB MCP de lectura, Git, PowerShell, Bun, Hono y MongoDB rs0.
- **Ruta y límites.** La ruta estática precede a /:id. Se exige POST, autenticación, rol admin y ausencia de consulta antes de abrir el lector. La ventana fija de 60 segundos por IP directa admite cinco intentos de importación, incluidos los rechazados. Se mantienen 300 solicitudes generales y diez de registro/login. Se comprobaron la quinta importación, la sexta con 429 y Retry-After, reinicio, independencia de IPv4 e IPv6, cabeceras de IP ignoradas, health y preflight exentos. GET, PUT, DELETE y PATCH de importación dieron 405 con Allow POST. Los cuatro endpoints manuales conservaron su comportamiento.
- **Entrada.** Lectura en memoria con comprobación de Content-Length y del tamaño real de cada bloque hasta 1100 KiB. Se cancela al exceder el límite. Se exige una sola parte de archivo file, delimitada y con nombre de archivo, de hasta 1 MiB. Se comprueba el contenido con UTF-8 fatal, BOM inicial opcional y encabezado exacto. LF y CRLF, máximo 1000 filas físicas, incluidas las vacías, sin crear fila por el terminador final. INVALID_CSV identifica errores de archivo y TOO_LARGE los excesos. El lector JSON se conserva intacto.
- **Funciones puras.** parseCsv, parseRow, parseCents y evaluateRows en utils/csv.ts. Comillas de campo completo, comas literales y comillas dobles escapadas. Una fila defectuosa no consume la siguiente. Se valida primero la estructura, luego producto y tienda por igualdad exacta tras trim en ambos lados, distinguiendo mayúsculas y tildes. Los mapas distinguen referencias desconocidas y ambiguas. Siguen importe, fecha gregoriana y fecha futura. Cada rechazo incluye solo fila y motivo, en orden desde la fila 2. Los totales se derivan de las filas, aceptaciones y errores del intento.
- **Importes y fechas.** Tras validar el texto USD se concatenan las cifras con la fracción completada a dos posiciones. Se eliminan ceros iniciales y se descartan más de nueve cifras significativas antes de BigInt. Se comprueba el intervalo 1 a 100000000 antes de convertir a number y reutilizar priceCents. Persistencia BSON int verificada. Se reutiliza day. businessDay captura una vez el día en America/Panama antes de runTransaction.
- **Persistencia.** Lectura secuencial de id y nombre de productos y tiendas en la misma instantánea. Se reconstruyen referencias, aceptaciones y rechazos en cada intento. Se renueva una vez cada producto y después cada tienda de filas válidas, por id ascendente en cada grupo. Upserts de priceRepository en orden de archivo. Solo se devuelve el informe del intento confirmado. Sin escrituras si todas las filas se rechazan. Se conservan runTransaction e isPriceCollision, sin cambios en transaction.ts, índices ni colecciones.

### Criterios de aceptación Backend

| Criterio | Resultado comprobado |
|---|---|
| AC-HU-10-01 | Cuatro procesadas, dos aceptadas. Arroz Sol 1 kg y Mercado Sur con espacios exteriores en fila 2, Pan en fila 5. Fila 3 UNKNOWN_PRODUCT y fila 4 INVALID_PRICE. |
| AC-HU-10-02 | Para la misma clave, 2.00, 2.50 y -1 dieron tres procesadas, dos aceptadas y un INVALID_PRICE en fila 4. Quedaron 250 centavos, el id original y el histórico anterior. |
| AC-HU-10-03 | Sin columna fecha se obtuvo 400 antes de escribir. Otro archivo dio 200 con cinco rechazos en las filas 2 a 6, UNKNOWN_STORE, FUTURE_DATE, INVALID_DATE, AMBIGUOUS_PRODUCT y UNKNOWN_PRODUCT. También se verificó AMBIGUOUS_STORE. Se simularon nombres heredados coincidentes con claves internas distintas en la base aislada sin alterar índices. Sin altas ni mutaciones. |
| AC-HU-10-04 | Consumer con archivo válido obtuvo 403 y visitante 401. Se instrumentaron las aperturas del lector y las consultas de precios. Ambas quedaron en cero durante los rechazos. |

### Evidencia y recuperación de la sesión

Al retomar el trabajo se revisaron la rama, el diff y los tres archivos nuevos. No quedaron procesos Bun ni bases de prueba. Se conservaron los siete archivos de implementación. Antes de la interrupción se verificaron 498 respuestas HTTP en cinco series. La primera serie de formato de 51 respuestas precedía a la sustitución del lector multipart. Se reemplaza en el recuento por la serie ampliada de 61 sobre el lector final. Tras la reanudación se verificaron 79 respuestas HTTP, incluidas 18 de concurrencia adicional.

| Serie computada | Respuestas HTTP | Momento |
|---|---:|---|
| Aceptación, autorización y compatibilidad manual | 29 | Recuperada |
| Límites por IP, chunked y regresiones de límites generales y de autenticación | 343 | Recuperada |
| Carreras con POST manual, otra importación y bajas de producto y tienda | 56 | Recuperada |
| Orden de escrituras, colisiones y rollback | 19 | Recuperada |
| Formato, multipart, tamaños y filas | 61 | Reanudación |
| Dos claves compartidas en orden inverso y rollback con varios padres | 18 | Reanudación |
| **Total sin duplicar la serie sustituida** | **526** | Incluye preparación y regresiones |

- **Límites.** Se probaron archivo de 1 MiB y multipart de 1100 KiB exactos y con un byte de exceso, lectura chunked correcta y corte del envío excesivo sin esperar el terminador. Se aceptaron 1000 filas válidas para una clave con 1000 upserts y dos renovaciones. Con 1001 se obtuvo 413 sin cambios. Se verificaron UTF-8 inválido, encabezado, campos adicionales, archivos repetidos, textos, boundary inválido, MIME de solicitud incorrecto, BOM, saltos, filas vacías, comillas y recuperación de línea.
- **Concurrencia real.** Se sincronizaron solicitudes HTTP pausando en memoria una primera escritura de producto. Se verificaron ambos órdenes de importación frente a POST manual, otra importación y cascadas confirmadas de producto y tienda. Si ganó la baja se releyeron referencias, se rechazó la fila afectada y se conservó otra válida. Si ganó el CSV se obtuvo 409 CONFIRM_REQUIRED con impacto y revisión actuales. No se detectaron precios huérfanos. Al reanudar se comprobaron también dos lotes con dos claves compartidas en órdenes inversos, con ambos desenlaces, ids estables e importes del último lote confirmado.
- **Fallos inducidos.** Se monitorizaron sesión, snapshot, majority, renovaciones y orden de upserts. Una inserción duplicada inducida dentro de la sesión provocó 11000 real del índice compuesto. Una colisión permitió recuperar el intento sin duplicar contadores ni errores y con una sola captura del día pese al cruce simulado de medianoche. Dos colisiones dieron 409 WRITE_CONFLICT. Un fallo tras el tercer upsert produjo 500 sin informe de éxito. Las instantáneas antes y después del aborto coincidieron, también con dos productos y dos tiendas. No se simuló otro commit incierto en HU-10 porque el componente transaccional auditado se mantuvo intacto.
- **Comprobaciones directas nuevas.** 52 satisfactorias fuera de HTTP. Se verificaron 19 conversiones monetarias, incluidas cadenas de 999999 dígitos, 21 casos de campos y comillas, seis de archivo, referencias e informe y seis aserciones de lectura limitada con Content-Length insuficiente o excesivo y cancelación.
- **Incidencias.** Bun aceptaba cabeceras de parte mal formadas o repetidas y datos tras el cierre. Se sustituyó la interpretación nativa por validación acotada de una sola parte. Se comprobaron cabeceras y parámetros duplicados, controles, cierre truncado y separadores adicionales. En el comprobador temporal se instrumentó getReader porque el getter body no se podía redefinir. Al obtener la misma IP en dos intentos IPv4 se verificó separación con 127.0.0.1 y ::1 sobre la misma aplicación. Los relojes, pausas y fallos inducidos se limitaron al proceso temporal.
- **Validación.** Typecheck y git diff --check dieron 0. Bun Test dio 1 con `No tests found!`, cero pruebas automatizadas ejecutadas. Git status --short mostró tres archivos nuevos y cinco modificados, sin staging. Se verificó la identidad de las bases temporales antes de retirarlas. MongoDB MCP mostró solo admin, config y local. Sin cambios en contratos, frontend ni dependencias.
- **Pendientes.** Revisión y aprobación de Diego, Frontend y suite formal de QA. La comprobación local usa un replica set de un primario y un contador por proceso. Sin commit, push, PR, cambios de Issues ni avance a HU-11.

### Reproducción parcial en PowerShell

Desde la raíz con API aislada, producto Arroz Sol 1 kg y supermercado Mercado Sur preparados. Configurar en privado la URL completa de importación en IMPORT_URL y la autorización de prueba en ADMIN_TOKEN. El ejemplo escribe los precios de prueba y conserva el último importe válido de 250 centavos. No crea archivos.

```powershell
Push-Location backend
try { bun run typecheck } finally { Pop-Location }
bun test
git diff --check
git status --short

Add-Type -AssemblyName System.Net.Http
$csv = @'
producto,supermercado,precio,fecha
 Arroz Sol 1 kg , Mercado Sur ,2.00,2020-12-31
Arroz Sol 1 kg,Mercado Sur,2.50,2020-12-31
Arroz Sol 1 kg,Mercado Sur,-1,2020-12-31
'@
$client = [System.Net.Http.HttpClient]::new()
$form = [System.Net.Http.MultipartFormDataContent]::new()
try {
    $client.DefaultRequestHeaders.Authorization = [System.Net.Http.Headers.AuthenticationHeaderValue]::new('Bearer', $env:ADMIN_TOKEN)
    $file = [System.Net.Http.ByteArrayContent]::new([Text.Encoding]::UTF8.GetBytes($csv))
    $form.Add($file, 'file', 'precios.csv')
    $response = $client.PostAsync($env:IMPORT_URL, $form).GetAwaiter().GetResult()
    [int]$response.StatusCode
    $response.Content.ReadAsStringAsync().GetAwaiter().GetResult()
} finally {
    $form.Dispose()
    $client.Dispose()
}
```

### 2026-12-14 · Auditoría puntual del lector multipart de HU-10 (#13)

- **Encargo.** Backend, OpenAI Codex (GPT-6), skill backend, GitHub MCP, MongoDB MCP de lectura, Bun, curl y PowerShell. Tras la evaluación estática favorable de ChatGPT, comprobar exclusivamente el lector de multipart/form-data en feat/backend-csv-import.
- **Reglas.** [RFC 7578, apartados 4 y 8](https://www.rfc-editor.org/rfc/rfc7578.html#section-4) exige boundary y registra cero parámetros opcionales para este tipo. [RFC 9110, 5.6.6](https://www.rfc-editor.org/rfc/rfc9110.html#section-5.6.6) permite espacio horizontal alrededor del punto y coma y no alrededor del signo igual de parámetros HTTP. Se conserva el perfil de un solo boundary, sin parámetros adicionales en Content-Type. La parte requiere Content-Disposition form-data, nombre file y filename no vacío para distinguirla de texto. No se interpreta la ruta ni se usa el nombre para escribir en disco.
- **Defectos reproducidos.** El lector rechazaba espacios o tabulaciones de transporte después de los delimitadores y no decodificaba pares escapados en valores entrecomillados. Además aceptaba como datos una línea iniciada por el marcador completo seguido de letras. Según [RFC 2046, 5.1.1](https://www.rfc-editor.org/rfc/rfc2046.html#section-5.1.1), ese prefijo está reservado al inicio de línea y el receptor debe tolerar relleno horizontal. Se corrigieron esos casos solo en middleware/multipart.ts. La primera coincidencia tras CRLF debe ser el cierre único. Se mantienen los límites, las comprobaciones de duplicados y el rechazo de contenido sobrante. La política de esta API excluye preámbulos y epílogos aunque MIME general los contempla.
- **Pruebas directas nuevas.** Ocho casos de delimitadores y parámetros antes de la corrección y los mismos ocho después. Se comprobaron relleno de apertura y cierre, escapes de boundary y name, espacios en el signo igual, parámetro adicional y dos sufijos de marcador.
- **Compatibilidad real.** Se enviaron tres archivos al servidor local con Bun FormData, curl.exe 8.23.0 con -F y System.Net.Http.MultipartFormDataContent en powershell.exe. Los tres devolvieron 200 con una fila aceptada y los importes de curl y PowerShell se cotejaron en MongoDB. No se ejecutaron navegadores. La prueba de Bun cubre la API FormData en ese entorno.
- **Evidencia HTTP.** 62 respuestas en dos series dirigidas de 14 y 48, incluidas 22 de preparación repetida. Además de los tres clientes, la segunda serie incluyó 26 rechazos sin escrituras ni cambios de instantánea, siete importaciones válidas, una consulta de comprobación y tres regresiones de transporte. Los casos dirigidos nuevos cubrieron parámetros ambiguos, escapes, relleno, cierres con sufijos y secuencias parecidas al delimitador. Se conservaron los cuatro números de fila de datos en el recuento de una importación con dos nombres desconocidos entre dos filas válidas, con rechazos en 3 y 4 y ambos precios persistidos.
- **Regresiones representativas.** Se reejecutaron rechazos de partes y cabeceras repetidas, campos adicionales, cierre truncado, datos sobrantes, CSV y UTF-8 inválidos, 401 y 403. Se admitieron exactamente 1 MiB de archivo y 1100 KiB totales y se rechazó un byte adicional. Se comprobó chunked válido, corte de chunked excesivo antes del terminador y 413 por Content-Length sin esperar al cuerpo. No se repitió la serie completa anterior.
- **Estado.** Typecheck y git diff --check dieron 0. Bun Test dio 1 con `No tests found!` y cero pruebas automatizadas. Se verificó la identidad de ambas bases temporales antes de eliminarlas. Solo se modificaron el lector y esta bitácora durante la auditoría. Revisión y aprobación de Diego pendientes. Sin staging, commit, push, PR ni cambios de Issues.

Diff incremental exacto del lector frente al contenido recuperado antes de esta auditoría, sin líneas de contexto.

```diff
--- a/backend/src/middleware/multipart.ts
+++ b/backend/src/middleware/multipart.ts
@@ -49 +49 @@ function validateHeaders(text: string) {
-    params.set(key, match[2] ?? match[3] ?? "");
+    params.set(key, match[2]?.replace(/\\(.)/g, "$1") ?? match[3] ?? "");
@@ -53,0 +54,5 @@ function validateHeaders(text: string) {
+function skipPadding(body: Buffer, offset: number) {
+  while (body[offset] === 32 || body[offset] === 9) offset++;
+  return offset;
+}
+
@@ -57,2 +62,2 @@ export async function readCsvFile(request: Request) {
-  const match = /^multipart\/form-data\s*;\s*boundary=(?:"([^"]+)"|([a-z0-9'+_.-]+))$/i.exec(type);
-  const boundary = match?.[1] ?? match?.[2];
+  const match = /^multipart\/form-data[ \t]*;[ \t]*boundary=(?:"((?:[^"\\]|\\.)+)"|([a-z0-9'+_.-]+))$/i.exec(type);
+  const boundary = match?.[1]?.replace(/\\(.)/g, "$1") ?? match?.[2];
@@ -63,2 +68,2 @@ export async function readCsvFile(request: Request) {
-  const start = "--" + boundary + "\r\n";
-  const end = "\r\n--" + boundary;
+  const marker = "--" + boundary;
+  const opening = skipPadding(body, marker.length);
@@ -66,2 +71,4 @@ export async function readCsvFile(request: Request) {
-  if (body.indexOf(start) !== 0 || headersEnd < start.length) throw new AppError("INVALID_CSV");
-  validateHeaders(body.toString("latin1", start.length, headersEnd));
+  if (body.indexOf(marker) !== 0 || body.indexOf("\r\n") !== opening || headersEnd <= opening + 2) {
+    throw new AppError("INVALID_CSV");
+  }
+  validateHeaders(body.toString("latin1", opening + 2, headersEnd));
@@ -69,7 +76,6 @@ export async function readCsvFile(request: Request) {
-  // Una segunda parte o un cierre truncado invalidan todo el envío.
-  const stop = body.indexOf(end + "--", headersEnd + 4);
-  if (stop < 0) throw new AppError("INVALID_CSV");
-  for (let pos = body.indexOf(end, headersEnd + 4); pos < stop; pos = body.indexOf(end, pos + end.length)) {
-    let offset = pos + end.length;
-    while (body[offset] === 32 || body[offset] === 9) offset++;
-    if (body[offset] === 13 && body[offset + 1] === 10) throw new AppError("INVALID_CSV");
+  // RFC 2046 §5.1.1: ninguna línea de la parte puede comenzar por el delimitador.
+  // La primera coincidencia debe cerrar el archivo único, sin partes ni datos posteriores.
+  const stop = body.indexOf("\r\n" + marker, headersEnd + 2);
+  const close = stop + 2 + marker.length;
+  if (stop < headersEnd + 4 || body.toString("latin1", close, close + 2) !== "--") {
+    throw new AppError("INVALID_CSV");
@@ -77 +83 @@ export async function readCsvFile(request: Request) {
-  const tail = body.subarray(stop + end.length + 2);
+  const tail = body.subarray(skipPadding(body, close + 2));
```

## 2026-12-14 · Cierre Backend HU-10 (#13)

GitHub MCP confirmó la integración del [PR #36](https://github.com/Diegoalevq/compareprice/pull/36) en develop. Git confirmó que el commit del agente `b12b7e954c870368214e82bb3a9121caef8e88b3` es el segundo padre de `54513e6de61cceef791be6e19b1644bba453e91b`, coincidente con develop remoto y la base de HU-11.

## 2026-12-14 · Backend · Historial de precios (#14)

- **Encargo.** OpenAI Codex (GPT-6), skill backend, GitHub MCP, MongoDB MCP de lectura, Git, PowerShell, Bun, Docker y MongoDB rs0. Implementar exclusivamente GET /api/products/:id/history en feat/backend-price-history para el [Issue #14](https://github.com/Diegoalevq/compareprice/issues/14). Dependencia HU-09. BR-05, BR-11, BR-13, BR-14, BR-24, BR-25 y BR-26.
- **Consulta.** Solo consumer. Se reutilizan autorización, idSchema, range con day, noBody, requireMethod y serialización del producto. Se extrajo serializeStoreRef para compartir id y nombre públicos con la serialización de tiendas. El servicio comprueba el rango recibido antes de acotar el extremo superior a hoy en America/Panama, capturado una vez antes de runTransaction. Se filtra por producto, tienda opcional y extremos inclusivos. Se consultan producto, tiendas y precios secuencialmente con la misma sesión en el primario, snapshot y majority. Sin cambios en transaction.ts ni escrituras del historial.
- **Funciones puras.** groupPoints separa cada par producto y tienda. summarizePoints ordena una copia por día, conserva huecos y distingue noData, insufficient y sufficient. changePercent usa BigInt para dividir la magnitud de la diferencia multiplicada por 10000 entre el primer importe. Suma uno si el doble del residuo alcanza el divisor y restituye el signo antes de convertir las centésimas a porcentaje. Sin cero negativo ni resultados derivados persistidos.
- **AC-HU-11-01.** Tras ingresar los días 5, 3 y 1 de mayo de 2025 en ese orden, la consulta inclusiva del 1 al 3 devolvió solo 1 y 3, con 200 y 250 centavos y variación del 25 %.
- **AC-HU-11-02 y 03.** Intervalo invertido produjo 400 INVALID_RANGE sin serie. Una tienda existente sin observaciones devolvió points vacío, noData y changePercent null. Un filtro de tienda inexistente devolvió 200 con series vacío. Aviso visual pendiente de Frontend.
- **HTTP.** 57 respuestas verificadas, incluidas preparación y regresiones. Se comprobaron varias tiendas en orden binario, una sin datos, otro producto, subidas, bajadas, igualdad, punto único, intervalos abiertos, futuros y sin filtros. Una observación futura insertada directamente en la base aislada quedó excluida. Se verificaron 401 de visitante, 403 de admin, 404 de producto ausente, ids y fechas inválidos, consultas repetidas o desconocidas, GET con cuerpo y métodos indebidos con Allow GET. Pasaron las regresiones de catálogo y precios manuales, incluida la retirada de una observación.
- **Consistencia.** Se monitorizó la secuencia de lecturas y commit en una sola transacción. Las instantáneas antes y después de las consultas coincidieron, incluidas las revisiones. En otra lectura se intercaló un POST real de HU-09 tras leer el producto y antes de consultar las tiendas y precios. La sustitución se confirmó con el mismo id. La instantánea en curso conservó 250 centavos el día 3. La consulta siguiente leyó 300 y calculó 50 % del 1 al 3.
- **Verificación directa.** 19 comprobaciones satisfactorias fuera de HTTP, 13 de cálculo y seis de separación, orden, conservación de entradas y estados. Se incluyeron mitades positivas y negativas de 3,125 % y 0,005 %, los extremos de 1 y 100000000 centavos y ausencia de cero negativo con Object.is.
- **Estado.** Sin incidencias funcionales detectadas. Typecheck y git diff --check dieron 0. Bun Test dio 1 con `No tests found!`, cero pruebas automatizadas. Git status --short mostró dos archivos nuevos y cinco modificados sin staging. Se verificó la identidad de la base temporal antes de eliminarla. MongoDB MCP mostró solo admin, config y local. Pendientes revisión y aprobación de Diego, Frontend y QA. Sin commit, push, PR, cambios en Issues ni avance a HU-12.

### Reproducción parcial en PowerShell

Desde la raíz con una API de prueba y observaciones preparadas el 1, 3 y 5 de mayo de 2025. Configurar en privado API_URL con el prefijo hasta /api, PRODUCT_ID, STORE_ID y CONSUMER_TOKEN.

```powershell
Push-Location backend
try { bun run typecheck } finally { Pop-Location }
bun test
git diff --check
git status --short
$headers = @{ Authorization = "Bearer $env:CONSUMER_TOKEN" }
$url = "$env:API_URL/products/$env:PRODUCT_ID/history"
Invoke-RestMethod -Headers $headers -Uri "${url}?storeId=$env:STORE_ID&from=2025-05-01&to=2025-05-03" | ConvertTo-Json -Depth 6
Invoke-RestMethod -Headers $headers -Uri "${url}?storeId=$env:STORE_ID&to=2024-12-31" | ConvertTo-Json -Depth 6
```

## 2026-12-14 · Cierre Backend HU-11 (#14)

GitHub MCP confirmó la integración del [PR #37](https://github.com/Diegoalevq/compareprice/pull/37) en develop. El commit del agente `2745e135256e4e3f2cc053650fbaf102f092f6ef` es el segundo padre de `10db2884737e18befa502ef050976944f68beab7`, verificado con Git y coincidente con develop remoto y la base de HU-12.

## 2026-12-14 · Backend · Comparación de precios vigentes (#15)

- **Encargo.** OpenAI Codex (GPT-6), skill backend, GitHub MCP, MongoDB MCP de lectura, PowerShell, Git, Docker, Bun y MongoDB rs0. Implementar GET /api/compare/:productId en feat/backend-price-compare para el [Issue #15](https://github.com/Diegoalevq/compareprice/issues/15). BR-05, BR-08, BR-11, BR-14, BR-15 y BR-16. Se consultó también el [Issue #16](https://github.com/Diegoalevq/compareprice/issues/16). Se incluyó BR-17 porque savingsCents es obligatorio en el contrato compartido. La verificación formal de HU-13 queda pendiente.
- **Vigencia.** El servicio captura una vez el día comercial de Panamá antes de runTransaction. En una sesión se leen producto y tiendas y se ejecuta una agregación para todos los supermercados. currentPrices admite varios ids de producto, filtra hasta hoy y ordena por producto, tienda y fecha descendente conforme a uq_product_store_date. Se toma la primera observación de cada par. La selección es independiente del orden de carga y reutilizable para futuras consultas. Se comparte listStoreRefs con historial, con orden binario por nameKey e id. Se reutilizan serializeProduct y serializeStoreRef.
- **Cálculos.** buildOffers conserva el orden de las tiendas e incluye una oferta por tienda, sin sucursales independientes, con fecha e importe null si faltan. summarizeAmounts recibe solo importes disponibles en centavos, determina extremos, ganadores en orden y estado sin alterar las entradas. Con una oferta disponible ambos extremos coinciden y su tienda gana. El ahorro es null con menos de dos precios y en otro caso máximo menos mínimo, incluido cero ante igualdad.
- **AC-HU-12-01.** En A se cargaron 300 centavos del 5 de mayo de 2025 y después 100 del día 2. A conservó 300 como máximo, B ganó con 200 y C tuvo ambos campos null. Se excluyó una observación futura preparada directamente en la base aislada.
- **AC-HU-12-02.** A y B ganaron conjuntamente con 200 frente a C con 300. Se verificó el orden A, B, C pese a crear las tiendas en orden inverso. También se comprobó el empate total con ahorro cero.
- **AC-HU-12-03.** Otro producto sin precios devolvió las tres ofertas sin precio, extremos y ahorro null, ganadores vacíos y noData. Sin supermercados se obtuvo offers vacío y noData. Los avisos visuales corresponden a Frontend.
- **HTTP.** 47 respuestas verificadas, incluidas preparación y regresiones. Se comprobaron precio único, separación de productos, importes de 1 a 100000000, permisos de consumer, visitante 401, admin 403, id inválido, producto ausente, parámetros, cuerpo y métodos indebidos con Allow GET. Tras borrar el vigente de A reaparecieron los 100 centavos del día 2. Pasaron las regresiones de catálogo, historial y precios manuales.
- **Consistencia.** La monitorización mostró producto, tiendas, una agregación y commit con una misma sesión y transacción, snapshot y majority. Las consultas conservaron los documentos y revisiones. En otra petición se intercaló un POST real después de leer el producto y antes de consultar tiendas y precios. El POST sustituyó 300 por 200 en A conservando id. La comparación en curso vio 300 y la siguiente mostró 200 y empate con B.
- **Funciones puras.** Diez comprobaciones directas satisfactorias fuera de HTTP, siete de extremos, estados, empates y ahorro y tres de ofertas, ausencia y conservación de entradas.
- **Estado.** Sin incidencias funcionales detectadas. Typecheck y git diff --check dieron 0. Bun Test dio 1 con `No tests found!`, cero pruebas automatizadas. Git status --short mostró tres archivos nuevos y cinco modificados sin staging. Se verificó la identidad de la base temporal antes de eliminarla. MongoDB MCP mostró solo admin, config y local. Pendientes revisión de Diego, Frontend y QA. Sin cambios en transaction.ts, índices ni contratos. Sin commit, push, PR ni cambios en Issues.

### Reproducción parcial en PowerShell

Desde la raíz con una API aislada y el producto de AC-HU-12-01 preparado. Configurar en privado API_URL con el prefijo hasta /api, PRODUCT_ID y CONSUMER_TOKEN.

```powershell
Push-Location backend
try { bun run typecheck } finally { Pop-Location }
bun test
git diff --check
git status --short
$headers = @{ Authorization = "Bearer $env:CONSUMER_TOKEN" }
$url = "$env:API_URL/compare/$env:PRODUCT_ID"
Invoke-RestMethod -Headers $headers -Uri $url | ConvertTo-Json -Depth 5
```

## 2026-12-14 · Cierre Backend HU-12 (#15)

GitHub MCP confirmó la integración del [PR #38](https://github.com/Diegoalevq/compareprice/pull/38) en develop. Git confirmó que el commit del agente `71dc9b609e2dddaef5c70906994f4917e0ef56d9` es el segundo padre de `8bfa32a2ac48c69a37ad1e45801cddec61b125ae`, coincidente con develop remoto y la base de HU-13.

## 2026-12-14 · Backend · Ahorro por producto (#16)

- **Encargo.** OpenAI Codex (GPT-6), skill backend, GitHub MCP, Git, PowerShell, Bun, Docker y MongoDB rs0. Verificar BR-05, BR-11, BR-15, BR-16 y BR-17 en feat/backend-product-savings para el [Issue #16](https://github.com/Diegoalevq/compareprice/issues/16). Se reutilizó GET /api/compare/:productId porque compareProduct y summarizeAmounts de HU-12 ya calculan el ahorro sobre los importes vigentes disponibles en centavos. Solo cambió esta bitácora.
- **AC-HU-13-01.** Con 210 en A, 275 en B y C sin precio ni fecha, los extremos fueron 210 y 275, ganó A y savingsCents fue 65 con estado sufficient.
- **AC-HU-13-02.** Tras sustituir el precio de B por 210, ganaron A y B en ese orden. savingsCents fue el número 0 y el estado sufficient.
- **AC-HU-13-03.** Solo A con 210 dio ambos extremos en 210, A como única ganadora, ahorro null e insufficient. Sin precios se obtuvieron extremos y ahorro null, ganadores vacíos y noData.
- **Evidencia.** 20 respuestas HTTP verificadas, 14 de preparación y regresión y seis del comparador (cuatro 200 de consumer, 403 de admin y 401 de visitante). Cero comandos de escritura observados durante las consultas e instantáneas de datos y revisiones idénticas antes y después. Cinco casos directos de summarizeAmounts cubrieron los cuatro escenarios y los extremos de 1 y 100000000 centavos con diferencia de 99999999. Se comprobó la conservación de las entradas congeladas en cada caso.
- **Validación.** Se verificó la identidad de la base temporal antes de eliminarla y se confirmó su ausencia. Typecheck y git diff --check dieron 0. Bun Test dio 1 con `No tests found!` y cero pruebas automatizadas. Las comprobaciones fueron temporales. Git status --short mostró únicamente specs/ai-log.md sin staging. Sin defectos detectados. Pendientes aprobación de Diego, avisos y formato USD con dos decimales en Frontend y QA formal.

### Reproducción parcial en PowerShell

Desde la raíz con una API de prueba y el producto de AC-HU-13-01 preparado. Configurar en privado API_URL hasta /api, PRODUCT_ID y CONSUMER_TOKEN.

```powershell
Push-Location backend
try { bun run typecheck } finally { Pop-Location }
bun test
git diff --check
git status --short
$headers = @{ Authorization = "Bearer $env:CONSUMER_TOKEN" }
$result = Invoke-RestMethod -Headers $headers -Uri "$env:API_URL/compare/$env:PRODUCT_ID"
$result | ConvertTo-Json -Depth 5
if ($result.savingsCents -ne 65 -or $result.status -ne 'sufficient') { throw 'Ahorro inesperado' }
```

## 2026-12-14 — Backend — HU-13 y HU-14 (#17)

- Cierre Backend de HU-13 (#16). GitHub MCP confirmó la integración del [PR #39](https://github.com/Diegoalevq/compareprice/pull/39) en `develop`. El commit `aebb611` es el segundo padre del merge `cfd6b1aec425630f19375c5c32f2adf0544c800a`, punto de partida verificado en Git de `feat/backend-shopping-lists`.
- Encargo de Diego para HU-14. Implementar y comprobar exclusivamente las cinco operaciones de listas personales del Issue #17. BR-03, BR-05, BR-18 y BR-20. OpenAI Codex (GPT-6), skill `backend`, GitHub MCP, MongoDB MCP en lectura, Git, PowerShell, Bun, driver oficial de MongoDB y Docker Compose.
- GET y POST en `/api/lists`, GET, PUT y DELETE en `/api/lists/:id`. Solo consumer. La identidad procede de la autenticación. La colección se filtra por `userId` y se ordena por `createdAt` descendente e `_id` ascendente. El detalle, cambio de nombre y borrado filtran simultáneamente por propietario e identificador. `getOwned` permite comprobar propiedad antes de consultar otros recursos en futuras historias.
- Reutilización de Named estricto, validación de identificadores y middleware de entrada. Se admiten nombres duplicados. El servidor asigna ObjectId, propietario, líneas vacías y fecha BSON del reloj inyectado. Solo se serializan id hexadecimal, nombre, líneas públicas y fecha UTC. Escrituras individuales atómicas sobre shoppingLists con los índices existentes. PUT usa `$set` únicamente sobre name y devuelve el documento actualizado. DELETE comprueba el recuento. Sin upsert, transacciones ni renovación de revisiones.

### Evidencias temporales de HU-14

- 80 respuestas HTTP verificadas contra el servidor Bun en puerto local efímero y MongoDB rs0. 13 de preparación y regresión de salud, autenticación, catálogo y precios, y 67 de listas. Estas últimas incluyen 49 rechazos dirigidos y 18 respuestas del ciclo de vida, incluida la carrera con PUT tardío.
- AC-HU-14-01 comprobado en Backend. Crear Semana, cambiar a Mes y consultar detalle y colección conservó id, fecha y líneas vacías.
- AC-HU-14-02 comprobado en Backend. Nombre vacío o de espacios devolvió 400 sin mutación. Tras DELETE, la colección propia quedó vacía.
- AC-HU-14-03 comprobado para las operaciones disponibles. Dos consumidores con listas propias aisladas. GET de detalle, PUT y DELETE sobre lista ajena e inexistente devolvieron 404 NOT_FOUND con cuerpos idénticos byte a byte y sin mutaciones. Queda pendiente comprobar contenido en HU-15 y comparación en HU-16.
- Se verificaron 401 para visitante y 403 para admin en las cinco operaciones, 405 con Allow en ambas rutas y 400 para identificadores inválidos, parámetros, cuerpos indebidos, tipos incorrectos, controles, 121 caracteres y campos adicionales incluidos userId, items y createdAt. Se aceptaron 120 puntos Unicode. Se comprobó el orden con empate temporal y nombres repetidos.
- Una línea preparada directamente en la base aislada se conservó al renombrar. Borrar la lista con esa línea dejó intactos los documentos y revisiones de catálogo y precios. Se observaron los comandos enviados al driver y sus filtros. Al pausar PUT antes de findOneAndUpdate y completar DELETE primero, PUT devolvió 404 sin recrear la lista.
- Tras comprobar nombre aleatorio, colecciones e identidades de los documentos se eliminó exclusivamente la base creada y se confirmó su ausencia. Docker requirió acceso al motor fuera del entorno restringido para consultar el estado. Contenedor saludable y rs0 con primario habilitado para escritura.
- `bun run typecheck` en backend y `git diff --check` dieron código 0. `bun test` en raíz dio código 1, `No tests found!`, cero pruebas automatizadas ejecutadas. Las comprobaciones temporales no constituyen una suite permanente. Sin incidencias funcionales detectadas. Pendientes QA formal, Frontend y revisión y aprobación de Diego. Sin staging, commit, publicación ni PR.

### Reproducción parcial en PowerShell

Usar una API de prueba aislada con API_URL terminada en /api y CONSUMER_TOKEN de prueba en el entorno. El ejemplo elimina únicamente la lista recién creada.

```powershell
$headers = @{ Authorization = "Bearer $env:CONSUMER_TOKEN" }
$uri = "$env:API_URL/lists"
$week = Invoke-RestMethod -Method Post -Uri $uri -Headers $headers -ContentType 'application/json' -Body '{"name":"Semana"}'
if ($week.id -notmatch '^[0-9a-f]{24}$') { throw 'Identificador inesperado' }
$detail = "$uri/$($week.id)"
try {
    $month = Invoke-RestMethod -Method Put -Uri $detail -Headers $headers -ContentType 'application/json' -Body '{"name":"Mes"}'
    if ($month.id -ne $week.id -or $month.createdAt -ne $week.createdAt -or $month.name -ne 'Mes' -or $month.items.Count -ne 0) { throw 'Cambio inesperado' }
    Invoke-RestMethod -Uri $detail -Headers $headers
    Invoke-RestMethod -Uri $uri -Headers $headers
} finally {
    Invoke-RestMethod -Method Delete -Uri $detail -Headers $headers
}
```

## 2026-12-14 — Backend — HU-14 y HU-15 (#18)

- Cierre Backend de HU-14 (#17). GitHub MCP confirmó la integración del [PR #40](https://github.com/Diegoalevq/compareprice/pull/40) en `develop`. Git confirmó el merge `95cfe6012855c6a80607cb19813cea60dff1b95f` y su segundo padre `79e9a815307affb05e3d7dc0589c2b4bf35fc02d`. La rama `feat/backend-list-items` parte de ese merge.
- Encargo de Diego para HU-15 (#18). Agregar, sustituir cantidades y retirar líneas de listas propias. Dependencias HU-06 y HU-14. BR-05, BR-09, BR-18 y BR-19. OpenAI Codex (GPT-6), skill `backend`, GitHub MCP (PR e Issues #17 y #18), MongoDB MCP en lectura, Git, PowerShell, Bun, Hono, Zod y driver oficial de MongoDB.
- Solo consumer. La sesión autenticada aporta el propietario. Las tres operaciones devuelven 200 y la lista pública completa mediante `serializeList`. Validación estricta de campos e ids, cantidades enteras de 1 a 10000 sin coerción, sin parámetros de consulta ni cuerpo en DELETE.
- POST `/api/lists/:id/items` ejecuta `runTransaction` con primary, snapshot y majority. Cada intento relee la lista mediante `getOwned` antes de acceder al producto. Reutiliza `touchProduct` del repositorio de precios para competir con el borrado administrativo. Suma en la misma posición o anexa una línea, limita el total por producto y las 1000 referencias distintas y guarda solo items por id y propietario en la misma sesión. Se comprueba la coincidencia. Sin reintento HTTP propio ni cambios en transaction.ts.
- PUT y DELETE `/api/lists/:id/items/:productId` usan `findOneAndUpdate` con lista, propietario y producto presente, sin upsert. PUT fija `items.$.quantity` mediante $set y DELETE usa $pull. Conservan el orden restante y las revisiones.

### Criterios y comprobaciones temporales

- AC-HU-15-01 comprobado en Backend. Dos unidades de arroz más una dejaron una línea de tres.
- AC-HU-15-02 comprobado en Backend. 0, −1 y 1.5 devolvieron 400 y un producto inexistente devolvió 404. Se conservaron los documentos y revisiones. También se rechazaron strings, booleanos, null, exceso, campos adicionales, ids inválidos, parámetros y cuerpos indebidos. Se comprobó 405 con Allow, 401 para visitante y 403 para admin.
- AC-HU-15-03 comprobado en Backend. El PUT dejó cuatro unidades y DELETE devolvió la lista vacía. Se comprobó la conservación del nombre, propietario, fecha e id, otras líneas y orden. Con un precio preparado, POST solo cambió la revisión del producto dentro del catálogo y PUT y DELETE no cambiaron catálogo ni precios.
- AC-HU-14-03 ampliado a contenido. Un segundo consumidor recibió cuerpos 404 NOT_FOUND idénticos byte a byte para lista ajena e inexistente en las tres operaciones. Se observaron seis comandos sobre listas filtrados por propietario, sin acceso a productos ni mutaciones. Comparación pendiente de HU-16.

| Ejecución completa | Respuestas HTTP verificadas | Preparación y regresión inicial incluidas | Comprobaciones directas agrupadas |
| --- | ---: | ---: | ---: |
| Contrato, permisos, criterios y rollback | 71 | 15 | 9 |
| Concurrencia, límites e integridad | 47 | 12 | 19 |
| Órdenes adicionales y conservación del catálogo | 23 | 13 | 5 |
| Total | 141 | 40 | 33 |

Las respuestas incluyen rechazos esperados, preparación repetida y el 500 inducido. Las comprobaciones directas agrupan verificaciones de comandos, estado persistido e integridad en los mismos escenarios. Se excluyó una ejecución parcial porque el monitor temporal confundía el documento update con el nombre de colección en findAndModify. Se corrigió el monitor y se repitió la primera tanda. Un identificador duplicado del script de carreras se corrigió antes de ejecutarlo. Ninguna incidencia exigió cambios de componentes compartidos.

### Sincronización, rollback e integridad

Servidor HTTP Bun local en puerto efímero y MongoDB rs0 real. En 17 carreras se interceptó temporalmente un método del driver en el proceso de prueba, se esperó la llegada de la primera petición al punto indicado, se dejó completar la otra por HTTP y se liberó la operación pausada. Se restauraron los métodos. Se monitorizaron comandos y se verificó el estado final. Se usaron datos directos aislados para fijar cantidades y preparar 999 productos. Los órdenes siguientes indican qué escritura se completó primero.

| Pausa antes de enviar el comando | Resultado observado |
| --- | --- |
| POST antes de updateOne del producto, tras leer la lista | Dos incrementos sobre 2 dieron 4 y luego 7. Dos altas de arroz ausente dieron una línea con 3. Desde 9999, un incremento llegó a 10000 y el otro recibió 400, conservándose la revisión ganadora. En cada carrera de dos POST se observaron tres lecturas propias en transacción. |
| POST antes de updateOne de lista, tras renovar el producto | Dos productos distintos quedaron en orden de confirmación. Desde 999 líneas una alta llegó a 1000 y la otra recibió 400 sin cambiar la revisión del perdedor. Ambas carreras mostraron tres lecturas propias. Con 1000 líneas se rechazó la 1001 y se permitió incrementar una ya presente. |
| POST antes de updateOne de lista frente a PUT o DELETE de línea | PUT fijó 4 y POST releyó y dejó 5. Tras retirar la línea, POST releyó y anexó una unidad. |
| PUT o DELETE de línea antes de findOneAndUpdate | POST dejó 6 y PUT fijó 4. En otra carrera POST dejó 2 y DELETE retiró la línea. PUT retrasado tras retirar la línea o borrar la lista dio 404 sin recrearlas. |
| POST antes de updateOne de lista frente a cambios de HU-14 | Tras renombrar, el reintento conservó Mes. Tras borrar la lista, el reintento devolvió 404 y se conservó la revisión original del producto. |
| Renombrado antes de findOneAndUpdate o borrado de lista antes de deleteOne | POST confirmó primero. El renombrado conservó la línea y, en la otra carrera, el borrado eliminó la lista. |
| POST antes de updateOne de producto frente al DELETE administrativo confirmado | El borrado ganó. POST releyó y devolvió 404 sin dejar la referencia. |
| DELETE administrativo confirmado antes de deleteOne del producto | POST ganó. El borrado reevaluó la dependencia y devolvió 409 PRODUCT_IN_LIST. También se bloqueó con revisión vigente y sin confirmación. Retirar la última línea conservó la revisión y permitió el siguiente borrado confirmado. |

- Rollback dirigido. Tras completarse la renovación del producto se lanzó un error temporal antes de enviar la escritura de lista. Se observó 500 INTERNAL_ERROR y abortTransaction. La comparación con el estado previo confirmó la restauración de la revisión y la lista. Se restauró el método en finally. No se detectaron referencias huérfanas ni líneas duplicadas en los escenarios comprobados.
- Se verificaron nombre aleatorio, colecciones e identidades antes de eliminar exclusivamente las cuatro bases temporales creadas, incluida la ejecución parcial. MongoDB MCP mostró únicamente admin, config y local. rs0 final en PRIMARY con health 1.
- Typecheck de backend y git diff --check dieron código 0. Bun Test en raíz dio código 1, `No tests found!`, cero pruebas automatizadas ejecutadas. Se revisó git status --short. Las comprobaciones temporales cubren órdenes controlados y no constituyen una suite permanente ni una prueba de caída del primario. Pendientes Frontend, QA formal y aprobación humana de Diego. Sin staging, commit, push ni PR.

### Reproducción parcial en PowerShell

Usar una API de prueba aislada con API_URL terminada en /api, CONSUMER_TOKEN en el entorno y PRODUCT_ID de un producto de prueba existente. El alta de una línea renueva la revisión del producto. El ejemplo elimina la lista recién creada.

```powershell
$headers = @{ Authorization = "Bearer $env:CONSUMER_TOKEN" }
$uri = "$env:API_URL/lists"
$list = Invoke-RestMethod -Method Post -Uri $uri -Headers $headers -ContentType 'application/json' -Body '{"name":"Semana"}'
if ($list.id -notmatch '^[0-9a-f]{24}$') { throw 'Identificador inesperado' }
$detail = "$uri/$($list.id)"
$line = "$detail/items/$env:PRODUCT_ID"
try {
    foreach ($n in 2, 1) {
        $body = @{ productId = $env:PRODUCT_ID; quantity = $n } | ConvertTo-Json
        $result = Invoke-RestMethod -Method Post -Uri "$detail/items" -Headers $headers -ContentType 'application/json' -Body $body
    }
    if ($result.items.Count -ne 1 -or $result.items[0].quantity -ne 3) { throw 'Suma incorrecta' }
    $result = Invoke-RestMethod -Method Put -Uri $line -Headers $headers -ContentType 'application/json' -Body '{"quantity":4}'
    if ($result.items[0].quantity -ne 4) { throw 'Cantidad incorrecta' }
    $result = Invoke-RestMethod -Method Delete -Uri $line -Headers $headers
    if ($result.items.Count -ne 0) { throw 'Se esperaba una lista vacía' }
} finally {
    Invoke-RestMethod -Method Delete -Uri $detail -Headers $headers
}
```

## 2026-12-14 — Backend — HU-15 y HU-16 (#19)

- Cierre Backend de HU-15 (#18). GitHub MCP y Git confirmaron el [PR #41](https://github.com/Diegoalevq/compareprice/pull/41) integrado en `develop`, commit `5e7119d` y merge `fd99c1e7bcd964a44c3d2382de9d85cd3b717b44`. La rama local activa era `feat/backend-list-comparison`. Con el árbol limpio se conservó esa rama y se creó la solicitada, `feat/backend-list-compare`, desde el mismo merge.
- Encargo de Diego para HU-16. Comparar listas propias y ofrecer el mismo resultado desde store-ranking. Dependencias HU-12 y HU-15. BR-05, BR-11, BR-14, BR-15 y BR-19 a BR-23. OpenAI Codex (GPT-6), skill `backend`, GitHub MCP (Issues #17 y #19 y PR #41), MongoDB MCP en lectura, PowerShell, Git, Docker Compose, Bun, Hono y driver oficial de MongoDB.
- GET `/api/lists/:id/compare` y GET `/api/dashboard/store-ranking?listId=ID` llaman a `listService.compare`. Solo consumer autenticado, sin cuerpo. La primera ruta rechaza parámetros y la segunda exige exclusivamente un listId válido y único. Se reutilizan catalogId, los middlewares y los errores públicos.
- Se captura una vez el día de Panamá antes de runTransaction. En primary con snapshot y majority, getOwned filtra por id y propietario antes de acceder a otras colecciones de negocio. La lista vacía termina ahí. Para listas con líneas se leen listStoreRefs y currentPrices en la misma sesión. Una agregación selecciona el último precio por par producto y supermercado hasta el día capturado. Sin escrituras, persistencia de cálculos ni cambios en transaction.ts.
- Las funciones puras exportadas indexCurrentPrices y buildListComparison separan los precios por tienda y producto. Se suman centavos enteros multiplicados por cantidades. Cada tienda aparece una vez. Las incompletas solo llevan su referencia y los ids faltantes en orden de lista. La clasificación estable por total conserva el orden binario de nameKey e id de listStoreRefs en empates. Se reutilizan serializeStoreRef y summarizeAmounts para referencias, ganadores y ahorro. Se mantuvo el contrato de HU-12.

### Criterios comprobados en Backend

| Criterio | Resultado de ambas rutas |
| --- | --- |
| AC-HU-16-01 | Dos arroces y una leche. A sumó 30 y B 31 centavos. C tenía arroz a 5 y carecía de leche vigente, sin total. Ganó A con ahorro 1 y estado sufficient. |
| AC-HU-16-02 | Con 500, 500 y 600 ganaron A y B con ahorro 100. Tras cambiar el precio de leche de C mediante PUT, tres mínimos de 500 y ahorro numérico 0. |
| AC-HU-16-03 | Con un completo ganó solo ese supermercado. Sin completos no hubo ganadores. Ambos casos devolvieron insufficient y ahorro null. También se verificó la lista con líneas sin supermercados. |
| AC-HU-16-04 | Lista vacía con estado empty, tres arreglos vacíos y ahorro null. No se consultaron supermercados ni precios. |
| AC-HU-14-03 | Se completó la cobertura Backend de comparación. Otro consumidor obtuvo cuatro respuestas 404 NOT_FOUND idénticas byte a byte entre lista ajena e inexistente y ambas rutas. Solo se consultó la lista tras autenticar, sin acceder a productos, supermercados ni precios. |

### Evidencias temporales

- 75 respuestas HTTP verificadas contra Bun en puerto efímero y rs0 real. Se contaron 23 de preparación y cambios de datos, 22 de comparación en 11 pares con cuerpos idénticos byte a byte, 24 rechazos esperados, 2 regresiones explícitas y 4 respuestas de concurrencia (dos comparaciones y dos PUT). Las regresiones comprobaron extremos y ahorro unitario de HU-12 y HU-13 y detalle y líneas de HU-14 y HU-15. Las altas de listas y líneas y el PUT de cantidad también utilizaron la API.
- Se comprobaron 401 para visitantes, 403 para admin, 405 con Allow GET y 400 para cuerpos GET, ids inválidos, parámetros omitidos, repetidos y adicionales, incluidos producto, categoría, supermercado y fechas. Se verificaron faltantes múltiples en orden de lista y tiendas creadas en orden inverso al desempate.
- Con reloj inyectado a las 04:59:59 UTC del 15 de diciembre, el filtro incluyó hasta el día 14 de Panamá. Se prepararon dos observaciones futuras directamente en la base aislada. Cargar después un precio anterior no desplazó al vigente. Reemplazar el arroz de A a 9 dejó total 28 y eliminar ese vigente recuperó el anterior a 12 y total 34.
- Seis comprobaciones directas separadas de HTTP. Índice de 2000 precios, máximo exacto de 1000 × 10000 × 100000000 = 10¹⁵ centavos, ahorro exacto de 999999990000000, 1000 faltantes sin total, conservación de entradas y empate estable con ahorro cero.
- La monitorización de comandos confirmó una sola agregación en cada una de las 22 comparaciones exitosas no vacías, incluidas las dos concurrentes. Se comprobaron ids en lote, fecha, orden de lecturas, misma sesión y número de transacción, snapshot y confirmación majority. En los 11 pares se compararon los documentos antes y después, incluidas revisiones. No hubo escrituras de comparación ni consultas individuales por producto o tienda.
- Para cada intercalación se interceptó temporalmente findOne de la lista en el proceso de prueba. Tras obtenerla y antes de consultar precios se completó un PUT real en otra sesión. Se restauró el método y se verificaron los documentos, permitiendo solo los cambios de la escritura preparada.
  - GET directo conservó los tres totales de 500 mientras la leche de A pasó de 480 a 481. La siguiente comparación mostró B y C a 500, A a 501 y ahorro 1.
  - Store-ranking conservó esos totales durante el cambio de dos a tres arroces. La siguiente comparación mostró C a 505, B a 510, A a 511 y ahorro 6.

### Incidencias y validación

- El contenedor MongoDB estaba detenido y el puerto rechazó la conexión. Se inició el contenedor existente sin alterar la configuración. El monitor temporal interpretó inicialmente el orden de MongoDB como objeto en lugar de Map. Se corrigió el monitor y se excluyó la ejecución parcial de 10 respuestas. No se detectaron defectos funcionales en la ejecución completa.
- Se cerraron los servidores y conexiones temporales. Se eliminaron únicamente las dos bases aleatorias creadas tras verificar nombre, colecciones e identificadores. MongoDB MCP confirmó solo admin, config y local. El contenedor quedó saludable y rs0 en PRIMARY con health 1.
- `bun run typecheck` en backend y `git diff --check` dieron código 0. `bun test` en raíz devolvió código 1, `No tests found!`, cero pruebas automatizadas ejecutadas. Se revisó `git status --short`. Comprobaciones temporales con usuarios y tokens de prueba generados en memoria. El límite monetario se verificó directamente en memoria. Pendientes revisión humana de Diego, Frontend y QA formal. Sin staging, commit, publicación ni PR.

### Reproducción parcial en PowerShell

Usar API_URL terminada en /api, CONSUMER_TOKEN de prueba y LIST_ID de una lista propia con datos estables entre lecturas.

```powershell
$headers = @{ Authorization = "Bearer $env:CONSUMER_TOKEN" }
$direct = Invoke-RestMethod -Headers $headers -Uri "$env:API_URL/lists/$env:LIST_ID/compare"
$ranking = Invoke-RestMethod -Headers $headers -Uri "$env:API_URL/dashboard/store-ranking?listId=$env:LIST_ID"
if (($direct | ConvertTo-Json -Depth 8 -Compress) -cne ($ranking | ConvertTo-Json -Depth 8 -Compress)) {
    throw 'Resultados diferentes'
}
$direct | ConvertTo-Json -Depth 8
```

## 2026-12-14 — Backend — HU-16 y HU-17 (#20)

- Cierre Backend de HU-16 (#19). GitHub MCP y Git confirmaron el [PR #42](https://github.com/Diegoalevq/compareprice/pull/42) integrado en develop con commit `ce93632` y merge `a34cdc234c90d52c9ca31b956ecee11b2bf47461`, base de `feat/backend-dashboard-summary`. El PR documenta el 403 de GitHub MCP y la autorización excepcional del director para crearlo mediante GitHub CLI.
- Encargo de Diego para HU-17. Implementar GET `/api/dashboard/summary` completo, incluidas las series y variaciones del contrato. BR-05, BR-11, BR-14, BR-15 y BR-24 a BR-28. OpenAI Codex (GPT-6), skill backend, GitHub MCP (PR #42 e Issues #20 y #21), Git, PowerShell, Bun, Hono, Zod y driver oficial de MongoDB. Quedan pendientes top-changes y la aceptación formal de HU-18. Se conservó store-ranking.
- Solo consumer. Validación estricta de productId, categoryId, storeId, from y to mediante extensión de priceQuery. Se valida el rango original antes de leer datos comerciales. Se captura una vez el día de Panamá y se limita el extremo superior efectivo. Fechas inclusivas y límites abiertos. Un periodo íntegramente futuro produce noData.
- dashboardSnapshot cruza producto y categoría, reutiliza listStoreRefs y lee precios del periodo en lote. Productos y supermercados en orden binario de nameKey e id. Lecturas secuenciales en la misma sesión de runTransaction con primary, snapshot y majority. Se omite la consulta de precios cuando faltan productos o supermercados seleccionados.
- La función pura buildSummary agrupa por par con groupPoints. Se extrajo buildSeries del historial para compartir serializeStoreRef, summarizePoints y changePercent. Se trasladó serializeProduct al servicio de productos y se ajustaron sus importaciones. Cada barra toma el último punto del periodo o importe y fecha null. summarizeAmounts obtiene extremos en centavos por producto exclusivamente sobre barras disponibles. Se cuentan entidades distintas con datos y registros filtrados. Si hay registros se conservan incluso productos seleccionados sin datos. Sin registros se devuelve exactamente `{"status":"noData","totals":null,"products":[]}`.

### Evidencias temporales de HU-17

| Criterio | Resultado en Backend |
| --- | --- |
| AC-HU-17-01 | Arroz vigente en A a 400. En enero de 2025, A pasó de 100 a 200 (+100 %), B tuvo 300 y C quedó sin dato. Extremos 200 y 300. Un producto, dos tiendas y tres registros. Sin arrastre de febrero. |
| AC-HU-17-02 | Categoría y 31 de enero. Arroz 200–300 y pasta 400–600, con dos productos, dos tiendas y cuatro registros. Al añadir arroz y A quedó una barra y ambos extremos en 200. |
| AC-HU-17-03 | Producto y categoría incompatibles devolvieron 200 con noData, totals null y products vacío. |

- 56 respuestas HTTP verificadas en servidor Bun local efímero y rs0 real. 17 de preparación, 3 regresiones explícitas (historial HU-11, comparador HU-12 y store-ranking HU-16), 15 rechazos esperados, 18 consultas ordinarias de Summary, 2 respuestas en la intercalación (GET y PUT) y 1 DELETE de precio. Usuarios y tokens de prueba generados en memoria.
- Se comprobaron 401, 403, 405 con Allow GET, cuerpo GET indebido, parámetros desconocidos, repetidos, vacíos e inválidos y 400 INVALID_RANGE con extremos futuros invertidos. Sin lecturas comerciales en los rechazos. Filtros individuales y combinados, ids sin coincidencia, periodos abiertos, inclusivos, sin rango y sin observaciones. Carga histórica fuera de orden y observación futura preparada directamente. Barras coherentes con las series, orden cronológico y producto sin puntos con extremos null.
- Se monitorizaron 19 lecturas exitosas de Summary. En 14 hubo una única consulta find de precios con ambos conjuntos de ids en lote. Las otras cinco omitieron precios por selección vacía o periodo futuro. Se verificaron orden de comandos, sesión, número de transacción, snapshot y majority. Sin consultas N+1 ni escrituras del endpoint. La comparación de documentos y revisiones antes y después del bloque de filtros y rechazos confirmó su conservación.
- Intercalación dirigida. Se interceptó temporalmente el cursor de precios tras consultar supermercados y antes de enviarlo a MongoDB. Un PUT real en otra sesión cambió la última observación de arroz en A de enero de 200 a 250. La consulta en curso conservó el informe previo de 200 y la siguiente mostró 250. Tras eliminar ese precio mediante la API, la barra recuperó 100. Se restauró el método en finally.
- Ocho comprobaciones directas de buildSummary independientes del recuento HTTP. Variaciones negativa, positiva y cero, estados insufficient y noData, extremos exactos de 1 y 100000000 centavos, metadatos públicos sin revisión y conservación de entradas.
- Sin incidencias funcionales ni correcciones adicionales durante las comprobaciones. Se cerró el servidor, se verificaron nombre, colecciones e ids de la base temporal y se eliminó únicamente esa base, confirmando su ausencia. rs0 final PRIMARY con health 1.
- Typecheck de backend y git diff --check finalizaron con código 0. Bun Test en raíz dio código 1, `No tests found!`, cero pruebas automatizadas ejecutadas. Se revisó git status --short. Las comprobaciones temporales no constituyen una suite permanente. Pendientes Frontend, representación gráfica, QA formal y aprobación humana de Diego. Sin staging, commit, publicación ni PR.

### Reproducción parcial en PowerShell

Usar API_URL terminada en /api, CONSUMER_TOKEN de prueba y PRODUCT_ID del arroz con los datos de AC-HU-17-01.

```powershell
$headers = @{ Authorization = "Bearer $env:CONSUMER_TOKEN" }
$uri = "$env:API_URL/dashboard/summary?productId=$env:PRODUCT_ID&from=2025-01-01&to=2025-01-31"
$result = Invoke-RestMethod -Uri $uri -Headers $headers
$report = $result.products[0]
if ($result.status -ne 'ok' -or $result.totals.recordCount -ne 3 -or $report.minCents -ne 200 -or $report.maxCents -ne 300) {
    throw 'Resumen de enero inesperado'
}
$result | ConvertTo-Json -Depth 10
```

### Auditoría y autorización de HU-17 (#20)

ChatGPT revisó estáticamente los diez archivos de Auditoria-HU17.txt, incluidos seguridad, filtros, fechas, cálculos, reutilización, snapshot y alcance. No identificó defectos bloqueantes ni pidió correcciones. Codex cotejó el diff y los tres archivos nuevos con el material auditado. Las 56 respuestas HTTP y las ocho comprobaciones directas corresponden a la ejecución temporal previa de Codex. La QA formal sigue pendiente.

El director aprobó la implementación Backend y autorizó staging, un commit, push y creación del PR de HU-17. La integración requiere aprobación humana posterior.

## 2026-12-14 — Backend — Cierre de HU-17 (#20)

GitHub MCP y Git confirmaron que el [PR #43](https://github.com/Diegoalevq/compareprice/pull/43) se integró en develop mediante el merge commit `e35474f67511eaf1ccebdbb7b7cfb1d8194f5e06`, con el commit aprobado `2c99965807d1aa470def12b3365c6b872d5edc4f` como segundo padre. ChatGPT realizó la auditoría estática y el director aprobó la implementación y posteriormente la integración.

GitHub MCP devolvió HTTP 403 tanto al crear el PR como al fusionarlo. El director concedió dos autorizaciones excepcionales independientes para usar GitHub CLI en esas operaciones. Se conservó la rama de origen y el historial, sin opciones administrativas, squash ni rebase. Los Issues #20 y #21 siguen abiertos. Frontend y QA formal pendientes.

## 2026-12-14 — Backend — HU-18 (#21), gráficos históricos y variación

- Encargo de Diego. Completar los destacados del dashboard y verificar en Backend las series históricas y variaciones ya disponibles en HU-17. BR-05, BR-11, BR-14 y BR-24 a BR-28. OpenAI Codex (GPT-6), skill backend, GitHub MCP, MongoDB MCP en lectura, Git, PowerShell, Bun, Hono, Zod y driver oficial de MongoDB. Se creó `feat/backend-dashboard-top-changes` desde develop limpio y sincronizado en el merge de HU-17. Sin rama ni PR abierto duplicado detectados. No se usó GitHub CLI para HU-18.
- GET `/api/dashboard/top-changes` devuelve exclusivamente `{increases:Change[],decreases:Change[]}`, con `Change = {product,store,changePercent}`. Solo consumer autenticado. Comparte con Summary el manejador dashboardRoute, dashboardQuery y readSummary. Aplica conjuntamente productId, categoryId, storeId, from y to. Rechaza rangos invertidos antes del cálculo, captura una vez el día de Panamá y excluye fechas futuras.
- Se reutiliza la lectura secuencial de dashboardSnapshot en runTransaction con primary, snapshot y majority. No hay petición HTTP interna ni segunda lectura de precios. La proyección pura exportada buildChanges recibe el Summary construido mediante groupPoints, buildSeries, summarizePoints, changePercent y los serializadores públicos existentes. Se decidió reutilizar el resumen completo para mantener una sola implementación, aunque también se construyen barras e indicadores que no se envían en Changes.
- Solo entran pares con serie sufficient y porcentaje redondeado distinto de cero. Se descartan null, cero y cambios redondeados a cero. Se ordenan arreglos nuevos por porcentaje descendente en aumentos y ascendente en reducciones. El orden estable conserva el desempate de Summary por producto y luego tienda, ambos por nameKey binario e id ascendente. Máximo cinco por signo, sin promedios.

### Criterios comprobados en Backend

| Criterio | Evidencia HTTP |
| --- | --- |
| AC-HU-18-01 | En enero de 2025 se recuperaron exactamente siete puntos, cargados fuera de orden y sin incluir la observación anterior. Arroz A 300/350/400 (+33,33 %), arroz B 400/300 (−25 %) y pasta A 200/250 (+25 %), las tres series sufficient. Changes devolvió arroz A y pasta A en ese orden y arroz B como única reducción. |
| AC-HU-18-02 | Arroz A el 15 de enero devolvió un punto de 350, insufficient y porcentaje null. Ambos arreglos de Changes vacíos. |
| AC-HU-18-03 | Febrero sin registros devolvió exactamente `{"status":"noData","totals":null,"products":[]}` y `{"increases":[],"decreases":[]}`. |
| AC-HU-18-04 | Ambos endpoints devolvieron 400 INVALID_RANGE sin lecturas comerciales. La comprobación directa y el orden de ejecución de readSummary confirmaron la salida antes del reloj, la transacción y los cálculos. |

### Evidencias temporales y validación

- 64 respuestas HTTP verificadas en el servidor Bun local de prueba y MongoDB rs0. 18 de preparación, 4 de Summary, 21 de Top Changes fuera de la intercalación, 14 rechazos esperados, 1 preflight CORS, 3 regresiones adicionales, 2 respuestas concurrentes (GET y PUT) y 1 DELETE de precio. Se usaron identidades de prueba generadas en memoria.
- Se comprobaron 401, 403, 405 con Allow GET, GET con cuerpo, parámetros desconocidos, repetidos, vacíos e inválidos y preflight 204. Se verificaron filtros individuales y combinados, extremos inclusivos, rangos abiertos, ausencia de rango, periodo futuro, ids sin coincidencia, cruce incompatible y producto sin registros. El reloj a las 04:59:59 UTC del 15 de diciembre conservó el día 14 de Panamá y excluyó una observación futura preparada directamente.
- Para comprobar el límite se prepararon directamente 36 observaciones de seis productos en tres tiendas. De siete aumentos y ocho reducciones elegibles se obtuvieron +80, +60, +50, +50, +50 y −90, −70, −50, −50, −50 %. Se contrastaron los pares y porcentajes con Summary, el orden de productos y tiendas en empates tras redondear y la forma pública de Product y StoreRef con marca y presentación. Se cubrieron también resultados de un solo signo y ausencia de cambios elegibles.
- Ocho comprobaciones directas separadas del recuento HTTP. Entrada congelada sin mutaciones, empate redondeado en el quinto puesto de cada signo (dos comprobaciones), exclusión de cero exacto y redondeado, exclusión de insufficient y noData, ausencia de registros, uso del porcentaje de la serie sin recalcular y validación anticipada del rango.
- Se monitorizaron las 22 consultas exitosas de Top Changes, incluida la concurrente. En 17 se emitió un único find de precios por lote y en cinco se omitió por selección vacía o periodo futuro. Se verificaron orden secuencial, sesión y transacción compartidas, snapshot, confirmación majority y orden binario. Sin N+1 ni escrituras de las consultas. Se compararon documentos y revisiones antes y después de los bloques de solo lectura.
- Se interceptó temporalmente el cursor tras leer supermercados y antes de enviar la consulta de precios. Un PUT real en otra sesión confirmó la corrección de 400 a 150 en el último precio de arroz A. La consulta en curso conservó +33,33 % y la siguiente mostró −50 %. Al eliminar ese registro mediante API, el último precio pasó a 350 y la variación a +16,67 %. Se restauró el método en finally.
- Regresiones satisfactorias de HU-11 (series idénticas), HU-12 (extremos 300 y 400, ahorro 100), HU-16 (ganador con total 600, ahorro 200 y tienda incompleta) y HU-17 (dos productos, dos tiendas con datos, siete registros, barras y extremos independientes de arroz 300–400 y pasta 250–250).
- Sin incidencias funcionales ni correcciones requeridas durante las comprobaciones. Se cerraron el servidor y las conexiones temporales. Se verificaron nombre aleatorio, colecciones e identificadores antes de eliminar únicamente la base propia. MongoDB MCP confirmó su ausencia. rs0 terminó en PRIMARY con health 1.
- Typecheck de backend y git diff --check dieron código 0. Bun Test en raíz devolvió código 1, `No tests found!`, cero pruebas automatizadas permanentes ejecutadas. Se revisaron git status --short y git diff --stat. Las verificaciones temporales cubren Backend. Pendientes auditoría estática, aprobación humana de Diego, representación visual y aceptación integral de Frontend y QA. Sin staging, commit, push ni PR.

### Reproducción parcial en PowerShell

Usar API_URL terminada en /api, CONSUMER_TOKEN de prueba y CATEGORY_ID de la categoría preparada para AC-HU-18-01.

```powershell
$headers = @{ Authorization = "Bearer $env:CONSUMER_TOKEN" }
$filters = "categoryId=$env:CATEGORY_ID&from=2025-01-01&to=2025-01-31"
$summary = Invoke-RestMethod -Uri "$env:API_URL/dashboard/summary?$filters" -Headers $headers
$changes = Invoke-RestMethod -Uri "$env:API_URL/dashboard/top-changes?$filters" -Headers $headers
if ($summary.totals.recordCount -ne 7 -or $changes.increases.Count -ne 2 -or $changes.decreases.Count -ne 1) {
    throw 'Recuento inesperado'
}
$changes | ConvertTo-Json -Depth 6
```

### Auditoría y autorización de HU-18 (#21)

Tras la verificación local independiente mediante PowerShell, ChatGPT revisó estáticamente los cuatro archivos de Auditoria-HU18.txt. La revisión cubrió seguridad, reutilización, filtros, ordenamiento estable, desempates, límite de cinco por signo, exclusión de null y cero e inmutabilidad. No identificó defectos bloqueantes ni correcciones requeridas. Codex confirmó que el diff completo coincidía con el auditado antes de añadir este registro.

Las 64 respuestas HTTP y las ocho comprobaciones directas corresponden a la ejecución temporal previa de Codex. La QA formal sigue pendiente. El director aprobó la implementación Backend y autorizó staging, un commit, push y creación del PR. La integración requiere aprobación posterior.

## 2026-12-14 · Backend · Cierre de HU-18 y preparación del seed (#45)

Tras la verificación local en PowerShell y la auditoría independiente de ChatGPT, Diego aprobó el commit `2976c7d630bfcb4a29a0aa47025102e5ef76dfeb`. GitHub MCP devolvió HTTP 403 al crear el [PR #44](https://github.com/Diegoalevq/compareprice/pull/44). El director autorizó excepcionalmente GitHub CLI solo para crear ese PR. Diego revisó y fusionó manualmente HU-18 en develop y sincronizó la rama por fast-forward. Se verificaron el PR fusionado y el merge real `c19c22bfcff746da319f595de8b2262f514bfc94` con el commit aprobado como segundo padre. Los Issues funcionales #4 a #21 siguen abiertos para Frontend y QA.

El director solicitó preparar la carga académica reproducible antes de Frontend. Tras otro HTTP 403 de GitHub MCP, autorizó excepcionalmente consultar etiquetas y crear y verificar el [Issue #45](https://github.com/Diegoalevq/compareprice/issues/45) con GitHub CLI. Se comprobó que sigue abierto con la etiqueta `agent:backend`. Diego creó manualmente `feat/backend-seed`. Al iniciar la implementación, la rama estaba limpia y coincidía con develop y origin/develop en el merge de HU-18.

### Implementación del Issue #45

- Agente Backend, OpenAI Codex (GPT-6), skill `backend`. PowerShell, Git, GitHub MCP para verificación, Bun, Hono, Zod, driver oficial de MongoDB y MongoDB MCP de solo lectura. Se consultaron AGENTS.md, el Issue y las especificaciones de arquitectura, modelo, reglas, criterios, API, resultado y bitácora.
- Encargo de implementar un seed explícito, atómico e idempotente para demostraciones, Frontend y QA. `backend/src/seed.ts` exporta configuración e inicialización y ejecuta la CLI solo con `import.meta.main`. `backend/src/seed/data.ts` construye el conjunto y `backend/src/seed/validate.ts` lo comprueba. `backend/src/db/mongo.ts` comparte la creación del cliente y la verificación del primario. El seed cierra su propia conexión en finally. `backend/src/schemas/environment.ts` expone el esquema de URI. `backend/src/utils/password.ts` comparte el hash extraído de `backend/src/services/auth.ts`. Se actualiza `specs/ai-log.md`. Sin cambios de rutas, índices, contratos ni transaction.ts.
- Solo requiere `MONGODB_URI`, `ADMIN_NAME`, `ADMIN_EMAIL` y `ADMIN_PASSWORD`. Valida URI y base, nombre obligatorio de 1 a 120 puntos de código, correo recortado en minúsculas y contraseña intacta de 8 a 128. Bun.password genera Argon2id asíncrono con sal aleatoria. Se verifican 65536 KiB, dos iteraciones y paralelismo uno. Los mensajes omiten valores sensibles.
- Datos exclusivamente simulados. Granos y pastas, Lácteos, Panadería, Conservas y Bebidas con seis presentaciones por categoría, 30 productos, Mercado Norte (A), Mercado Sur (B) y Mercado Oeste (C) con dos sucursales informativas cada uno. Un administrador, cero consumidores y cero listas iniciales. ObjectId fijos por tipo y posición, también para sucursales y observaciones. Conservar las posiciones al mantener el catálogo. Revisiones técnicas nuevas al crear los documentos.
- 499 observaciones en centavos enteros positivos. 83 pares producto y tienda con seis puntos mensuales del 15 de enero al 15 de junio de 2025 y un punto de té verde en junio. 27 productos con cobertura en las tres tiendas. Se validan cantidades, ids, revisiones, nameKey, marca y unidad, sucursales, referencias, terna única de producto, tienda y fecha, límites, día comercial de Panamá y escenarios de demostración. Las ausencias se conservan y los indicadores se calculan mediante la API.
- Con la API detenida se comprueba el primario escribible de rs0. Solo si no hay colecciones se preparan los índices existentes. Se exige la comprobación de índices antes de la carga y se rechaza una preparación incompatible sin repararla. En una sola transacción de runTransaction con primary, snapshot y majority se leen la marca, los posibles conflictos y, sin marca, el estado de las seis colecciones. Se insertan secuencialmente categorías, supermercados, productos, precios y finalmente el administrador. Su id constante, rol admin y correo normalizado coincidente identifican la carga completa en ausencia de otro administrador. Se reutilizan los reintentos del componente, incluida la relectura tras colisión de id. Sin upsert ni sustitución de credenciales.

### Evidencias temporales en bases aisladas

- 21 comprobaciones directas y de configuración satisfactorias. Una de normalización, cuatro de variables ausentes, cuatro de valores inválidos mediante CLI con salida 1 y mensajes seguros, dos de reproducibilidad y cantidades y diez rechazos de datos alterados (fecha futura, id repetido, tres referencias inválidas, terna repetida, importe fraccionario, nameKey, sucursal y precio de demostración).
- 13 escenarios de integración en 13 bases de rs0. Cuatro de inicialización y transacciones, ocho de incompatibilidad y uno de uso mediante API. Se cotejaron los documentos con el conjunto esperado, los índices y el hash con Bun.password.verify, incluida la conservación de espacios de la contraseña.
- Primera carga y repetición mediante CLI con código 0 en ambas. La segunda reconoció la marca. Los documentos ordenados por id, cantidades, revisiones y hash permanecieron idénticos.
- Fallo inducido tras insertar 5 categorías, 3 supermercados, 30 productos y 499 precios, antes del administrador. Las seis colecciones volvieron al estado vacío y no quedó marca. Tras retirar la instrumentación se completó la carga.
- Dos clientes llegaron a la primera escritura tras leer la base preparada vacía. Uno devolvió `created` y el otro `unchanged`. Una sola inserción administrativa, un conjunto completo, sin duplicados, sobrescrituras ni referencias huérfanas en este escenario.
- Se simuló la pérdida de respuesta tras un commit real con UnknownTransactionCommitResult y otro error al reintentar el commit. Se verificaron las opciones de la transacción y dos llamadas a commit. La advertencia de infraestructura remitió a comprobar la marca. La lectura confirmó carga completa y la reejecución conservó todos los documentos. La simulación no incluyó una caída real del primario.
- Ocho estados rechazados con código 1 y solicitud de conciliación humana. Consumidor ocupando la marca, colisión de correo, otro administrador, marca con correo distinto, marca válida más otro administrador, colisión de id de categoría, datos ajenos a la carga sin marca e índice uq_email sin unicidad. Los documentos permanecieron idénticos y el índice incompatible se conservó.
- 34 respuestas HTTP verificadas en el escenario de uso. 15 de autenticación, acceso de administrador a los 499 precios, registro y login de consumidor, catálogo, comparador, históricos y dashboard. Cuatro para AC-HU-16-01, doce para la lista de diez productos y tres modificaciones administrativas. Pasta con mínimo compartido y ahorro 25, lentejas con triple empate y ahorro 0, té verde con un único punto y cacao sin datos. Históricos de arroz en A, B y C con +100 %, −33,33 % y 0 %. Summary incluyó 30 productos, 29 con datos, tres tiendas y 499 registros. Top Changes devolvió cinco subidas y cinco bajadas contrastadas con Summary.
- AC-HU-16-01 reproducido mediante API con dos unidades de Arroz Isluna 1 kg y una de Leche Pradera Azul 1 L. A sumó 30 centavos (2 × 10 + 10), B sumó 31 (2 × 10 + 11) y C ofreció arroz a 5 sin observaciones de leche, incompleto y sin total. Ganador A y ahorro de 1 centavo. La segunda lista con una unidad de arroz, pasta, lentejas, frijoles, garbanzos, avena, yogur natural, queso blanco, mantequilla y crema obtuvo tres totales completos de 1820, 1825 y 1835 centavos y ahorro de 15.
- Tras renombrar una categoría, eliminar un precio y eliminar el cacao, se detuvo la API y se repitió el seed con nombre y contraseña diferentes y el mismo correo. Se conservaron todos los documentos, incluidos los dos usuarios, las dos listas, los 29 productos, los 498 precios, las revisiones y el hash original.
- Credenciales temporales en memoria. Se restauró la instrumentación, se cerraron servidor y clientes y se verificaron nombre único, colecciones e identificadores antes de eliminar cada base propia. MongoDB MCP confirmó cero bases con el prefijo temporal. rs0 inició y terminó en PRIMARY con salud 1. La base habitual compareprice permaneció sin modificaciones.
- Typecheck de Backend y git diff --check dieron código 0. Bun Test desde la raíz devolvió código 1, `No tests found!`, cero pruebas automatizadas permanentes ejecutadas. Se revisaron git status --short y git diff --stat. El resumen de Git excluye los archivos nuevos sin seguimiento. Sin incidencias funcionales observadas. Quedan pendientes auditoría estática de ChatGPT, aprobación de Diego, carga habitual y QA formal. Sin staging, commit, push ni PR.

### Reproducción parcial en PowerShell

Desde la raíz, con la API detenida y rs0 preparado, suministrar en privado las cuatro variables solo al proceso temporal. Verificar antes que la URI apunta a una base aislada autorizada. La primera ejecución sobre la base vacía debe completar la carga y la segunda reconocerla sin cambios.

```powershell
Push-Location backend
try {
    1..2 | ForEach-Object {
        bun --no-env-file src/seed.ts
        if ($LASTEXITCODE -ne 0) { throw 'Revisar la configuración, rs0 y la marca antes de continuar.' }
    }
} finally {
    Pop-Location
}
```

### 2026-12-14 · Auditoría y corrección del seed (#45)

ChatGPT auditó estáticamente los ocho archivos de Auditoria-Seed.txt. La revisión fue favorable en generación, seguridad administrativa, transacciones, idempotencia, reutilización y evidencias. Detectó que, sin marca, la comprobación de base vacía solo leía las seis colecciones del modelo y podía omitir documentos de otras colecciones.

Backend, OpenAI Codex (GPT-6), skill `backend`. En `backend/src/seed.ts`, prepare combina en un Set los seis nombres del modelo y los devueltos por la enumeración previa. Así se incluyen las colecciones preparadas después de enumerar una base nueva. listCollections permanece fuera de la transacción. Una marca válida sigue terminando sin cambios. Sin marca, cada findOne se ejecuta secuencialmente con la misma sesión y proyección de _id, antes de insertar. Cualquier documento detectado exige conciliación humana. Se requiere la API detenida y ausencia de intervenciones externas. La enumeración no forma parte del snapshot y no garantiza detectar colecciones creadas después ni escrituras externas posteriores al snapshot.

Cuatro escenarios dirigidos de Codex en cuatro bases temporales de rs0, todos satisfactorios.

- Seis colecciones preparadas y vacías. Carga completa con 5 categorías, 3 supermercados, 30 productos, 499 precios y un administrador.
- Colección adicional con un documento y sin marca. Salida 1 y mensaje seguro de conciliación humana. Documentos e identificadores de las siete colecciones intactos.
- Marca válida y colección con datos añadida después de la carga. Salida 0 sin cambios en documentos ni identificadores de las siete colecciones.
- Dos inicializaciones sincronizadas antes de la primera escritura. Resultados unchanged y created, una inserción administrativa y un conjunto completo sin duplicados ni referencias huérfanas.

Los ocho archivos pasaron la decodificación UTF-8 estricta. Bun devolvió «Lácteos» y «Configuración». El informe UTF-8 con BOM ya contenía los caracteres incorrectos, reproducidos al interpretar los bytes UTF-8 como Windows-1252, página predeterminada de Windows PowerShell 5.1 en este equipo. Para generar informes, leer las fuentes con Get-Content -Encoding UTF8. Se conservaron los textos y datos originales.

Typecheck de Backend y git diff --check con código 0. Bun Test en raíz con código 1, `No tests found!`, cero pruebas permanentes ejecutadas. Sin repetir las 34 respuestas HTTP. Se restauró la instrumentación, se cerraron las conexiones y se verificaron nombre, colecciones e ids antes de retirar las cuatro bases propias y confirmar su ausencia. rs0 terminó PRIMARY con salud 1. Sin cambios en compareprice. Pendientes segunda auditoría estática y aprobación de Diego.

## 2026-12-14 · Frontend · #47 · Infraestructura inicial

OpenAI Codex (GPT-6), skill `frontend`. Diego creó el Issue y la rama `feat/frontend-foundation`. GitHub MCP confirmó #47 abierto. Árbol inicialmente limpio, HEAD y develop en `cab1df9b81f20a2d8b3674d0a3cb1a57133ab0df`. Solicitud de preparar la SPA y comprobar la conexión real sin adelantar historias funcionales ni publicar cambios.

### Antecedente retrospectivo de #45 aportado por Diego

El director informó de la integración del PR #46 en develop, MongoDB 7 con rs0 saludable y dos ejecuciones idempotentes del seed con 538 documentos. Recuento final de 5 categorías, 30 productos, 3 supermercados con 6 sucursales, 499 precios, 1 administrador y 0 listas. Diego resolvió en privado la configuración local de JWT, expiración y origen CORS, sin cambios de código ni secretos versionados. Confirmó health, login administrativo y autenticación JWT mediante GET /api/auth/me y cerró #45. En #47 solo se repitió la consulta pública de health.

### Cambios y decisiones

- Modificados `package.json`, `frontend/package.json`, `bun.lock` y esta bitácora. Retirado `frontend/src/.gitkeep`. Bun incorporó react-router ^7.0.0 (7.18.7), @types/react ^19.0.0 (19.3.4) y @types/react-dom ^19.0.0 (19.3.0). Sin actualizar las versiones previas.
- Creados en frontend `.env.example`, `index.html`, `tsconfig.json`, `vite.config.ts` y copia local ignorada `.env` solo con VITE_API_URL=http://localhost:3000/api. Plugins React y Tailwind, puerto 5173 estricto, TypeScript estricto y comprobación conjunta desde la raíz.
- Creados bajo frontend/src `main.tsx`, `App.tsx`, `styles.css`, `groceries.svg`, `routes/AppRoutes.tsx`, `pages/Home.tsx`, `components/Connection.tsx`, `api/api.ts` y `types/api.ts`. Inicio y ruta desconocida con retorno. Diseño adaptable verde y neutro, ilustración propia, aviso académico, foco visible y estado anunciado. Comprobación al montar y a petición, con cancelación y descarte de respuestas obsoletas.
- Fetch centralizado con base pública validada, rutas restringidas a la API, sin redirecciones, persistencia ni reintentos automáticos. Bearer y callback de 401 explícitos para peticiones protegidas. JSON, FormData y errores según contrato.

### Verificaciones, incidencias y límites

- Instalación desde raíz con `bun install --no-env-file` falló por acceso temporal (1). Bun indicó lectura automática de .env pese al parámetro. No se inspeccionaron valores privados. Desde frontend, `bun --no-env-file install` con permisos de caché terminó en 0. Vite solo recibió VITE_API_URL como variable personalizada en el módulo inspeccionado. Búsqueda de identificadores privados sin coincidencias en fuentes y dist.
- `bun --no-env-file run typecheck` en raíz ejecutó ambos workspaces (0). El aislamiento bloqueó la resolución de la configuración por esbuild (1). Con acceso autorizado, `bun run build` (0, 43 módulos) y `bun run dev` (5173, salida voluntaria 0). GET / devolvió 200. GET /api/health devolvió 200 con status ok y origen permitido http://localhost:5173.
- Edge en perfil temporal (0). Revisión de capturas de disponibilidad a 1366 × 850 y 390 × 844 sin desbordamiento horizontal. Tailwind generó CSS y el botón mostró rgb(8, 118, 75). DOM verificado para carga, 503 NOT_READY, fallo de red, recuperación manual, configuración inválida y ruta desconocida con retorno. Fallos simulados en el navegador.
- Script temporal Node (0) con 13 solicitudes simuladas y rechazos previos a fetch. Incluyó prefijo, URL y rutas inválidas, JSON, FormData, respuesta vacía de colección, Bearer, 401, 409 con details, 503, respuestas inesperadas, red, escritura sin repetición y AbortError. Scripts, capturas y perfil retirados. Vite propio detenido. Sin cambios de Backend, Docker ni base habitual.
- `bun --no-env-file test` en raíz devolvió `No tests found!` (1), cero pruebas permanentes ejecutadas. Diff revisado y `git diff --check` con salida 0. Sin staging, commit, push ni PR. Pendientes auditoría independiente, capturas del director, decisión y aprobación de Diego y publicación posterior por indicación suya.

## 2026-12-14 · Frontend · HU-01–HU-10 · Issues #4–#13

Agente Frontend, OpenAI Codex (GPT-6), skill `frontend`. Diego autorizó agrupar las diez historias para la presentación y reservó las operaciones Git. Solicitó autenticación, navegación, catálogo, establecimientos y gestión de precios con CSV, pruebas aisladas y cambios locales para auditoría. Se retomó el trabajo conservando las comprobaciones satisfactorias.

**Antecedente verificado.** GitHub MCP confirmó la integración del PR #48 en develop y el cierre de #47. Los Issues #4–#13 estaban abiertos. La rama `feat/frontend-auth-admin` empezó limpia en `96ebc05959f28d323016e18c2e87397098d53486`, igual que develop local y remoto.

### Implementación y comprobaciones dirigidas

| Historia | Issue | Evidencia en Edge y API temporal |
| --- | --- | --- |
| HU-01 | #4 | Registro de consumidor con normalización de correo, contraseña con espacios y paso al login sin sesión automática. |
| HU-02 | #5 | Credenciales incorrectas, limpieza del campo, ingreso de ambos roles y cierre de sesión. |
| HU-03 | #6 | Consulta de perfil, redirección, acceso denegado, HTTP 401 y 403. En respuestas controladas se verificó la cancelación al salir, el descarte de un 401 tardío y el cierre por 401 de la sesión vigente. |
| HU-04 | #7 | Alta, edición, duplicado, bloqueo por productos y baja de categoría libre. |
| HU-05 | #8 | Alta, edición, nombre ambiguo, bloqueo por lista, revisión de impacto actualizada y confirmación de cascada. |
| HU-06 | #9 | Búsqueda y categoría combinadas, ausencia de coincidencias y limpieza. |
| HU-07 | #10 | Alta, edición, sucursales, conflicto y recarga, cancelación de baja, retiro de sucursal conservando precios y eliminación con dependencias. |
| HU-08 | #11 | Supermercado con dirección y estado sin sucursales. |
| HU-09 | #12 | Registro, sustitución, corrección, rechazo de tres decimales, filtros combinados y eliminación puntual. |
| HU-10 | #13 | Cabecera inválida, cuatro filas con dos aceptaciones y dos rechazos, motivos y último importe válido. Permiso de consumidor denegado. |

Se reutilizó Fetch. AuthContext conserva el JWT solo en memoria y distingue las sesiones por identidad de objeto. Las consultas descartan respuestas obsoletas. Los diálogos usan las revisiones del servidor sin reenvío automático. Importes con BigInt e Intl, fecha límite de Panamá. El CSV se envía con FormData y las filas aceptadas se deducen de las procesadas sin rechazo. Cambios limitados a frontend/src y esta bitácora, sin dependencias nuevas.

### Resultados e incidencias

- El primer typecheck detectó un problema de estrechamiento de tipos entre categoría y producto (2). Se corrigió con una guarda de tipo. `bun --no-env-file run typecheck` conjunto terminó en 0. `bun run build` desde frontend terminó en 0 con 54 módulos.
- Dos recorridos complementarios temporales con Edge, Vite y API local (0). Se revisaron capturas de precios a 1280 × 810 y catálogo a 390 × 844 sin desbordamiento horizontal. Solo se escribieron datos en dos bases propias de rs0 con prefijo cp_ui_. Se confirmó su eliminación y se retiraron perfiles, capturas y scripts temporales. Sin intervención en procesos habituales, Backend, Docker ni compareprice.
- `git diff --check` satisfactorio. `bun --no-env-file test` en raíz devolvió `No tests found!` (1), cero pruebas permanentes ejecutadas. Las comprobaciones dirigidas no cubren exhaustivamente todos los casos límite ni sustituyen la QA formal.
- Sin staging, commit, push ni PR. Pendientes auditoría independiente, decisión y aprobación de Diego y QA formal.

## 2026-12-14 · Frontend · HU-11–HU-18 · Issues #14–#21

Agente Frontend, OpenAI Codex (GPT-6), skill `frontend`. Diego autorizó agrupar las ocho historias de consumidor y solicitó integración real, comprobaciones aisladas y entrega local para auditoría. GitHub MCP confirmó el PR #49 integrado y los ocho Issues abiertos. El commit de integración en develop fue `b9a5146dd1307b09d8ff4c8a5b5f763be5afea2c`. La rama `feat/frontend-consumer-dashboard` comenzó limpia y coincidía con develop local y remoto.

### Decisiones y alcance

Se ampliaron la navegación, rutas protegidas, catálogo, controles y tipos del cliente. Se reutilizaron AuthContext, Fetch, useQuery, useEditor y el formato monetario. Se añadió /compare como selector y se cargan bajo demanda las páginas con Recharts. El historial conserva únicamente fechas observadas y separa las series sin rellenar huecos. Los filtros reemplazan la consulta anterior. La clasificación se consulta al abrir la comparación y permite actualizarla manualmente. El dashboard comparte ese componente y envía solo listId para los precios vigentes. Extremos, ahorros, clasificación y porcentajes proceden de la API. Sin nuevas dependencias.

### Comprobaciones dirigidas con Edge y API temporal

| Historia | Issue | Resultado observado |
| --- | --- | --- |
| HU-11 | #14 | Historial de arroz con 18 puntos, filtro de supermercado y fechas inclusivas con tres puntos, variación +40.00 %, un punto aislado, intervalo invertido y periodo vacío. |
| HU-12 | #15 | Selección por nombre y categoría, pasta con dos mínimos y cacao sin precios. |
| HU-13 | #16 | Ahorro de USD 0.25 en pasta, USD 0.00 en lentejas y datos insuficientes para té verde. |
| HU-14 | #17 | Crear, renombrar, consultar y eliminar. Otra cuenta no pudo consultar ni comparar una lista ajena. |
| HU-15 | #18 | Agregar 2 y luego 1 dejó 3 unidades. PUT fijó 4 y retirar dejó la lista vacía. Rechazo de 0, −1, 1.5 y 10001. |
| HU-16 | #19 | Lista vacía, empates dobles y triples, único completo y recálculo del servidor tras editar. Dos arroces y una leche dieron USD 0.30 y USD 0.31, ahorro USD 0.01 y Oeste sin leche ni total. |
| HU-17 | #20 | Dashboard con 29 productos con datos, 3 supermercados y 499 registros. Los cinco filtros combinados devolvieron 1 producto, 1 tienda y 3 registros. Clasificación personal independiente. |
| HU-18 | #21 | Barras, líneas, selección de informe, variaciones, secciones de aumentos y disminuciones. Se limpiaron indicadores y gráficos con filtros incompatibles o rango invertido. |

### Incidencias, resultados y pendientes

- Typecheck conjunto en raíz (0) y build de Frontend (0, 677 módulos). En la primera apertura de Recharts en desarrollo, Vite recargó la página y se perdió la sesión en memoria. Se añadió Recharts a optimizeDeps.include en frontend/vite.config.ts. El recorrido interrumpido se completó después del ajuste (0), incluida la comprobación de cierre de sesión y acceso denegado a administradores.
- Revisión visual en Edge del dashboard a 1366 × 1080 y 390 × 844, historial a 390 × 844 y clasificación a 1150 × 950. Las API temporales usaron los datos académicos en bases propias de rs0 con prefijo cp_consumer_. Se confirmó la eliminación de ambas bases y se retiraron scripts, capturas y perfiles temporales. Sin cambios en la base habitual, Backend, Docker, seed ni configuración privada.
- `git diff --check` satisfactorio. `bun --no-env-file test` en raíz devolvió `No tests found!` (1), cero pruebas permanentes ejecutadas. Verificación dirigida, sin prueba de volumen de 1000 productos distintos ni suite formal.
- Cambios locales sin staging, commit, push ni PR. Pendientes auditoría independiente, aprobación de Diego y QA formal.

## 2026-12-14 · QA y Reviewer/Seguridad · HU-01–HU-18 (#4–#21)

OpenAI Codex (GPT-6), skill `qa-reviewer`. Diego autorizó agrupar suite, revisión, correcciones mínimas e informe local para la presentación. GitHub MCP confirmó [PR #50](https://github.com/Diegoalevq/compareprice/pull/50) integrado y las historias abiertas. Inicio limpio en `test/qa-security`, mismo commit que develop local, origin/develop y develop remoto, `2ad4477cfb51308d67a516ac9ef237ca9ff001a2`.

- Se añadieron 12 unitarias y 8 integraciones en backend/tests, instrucciones en README y [reporte con 57 criterios](test-report.md). Se reutilizaron evidencias anteriores de Backend, seed y Edge. Resultado técnico combinado de 57 aprobados, 0 fallidos y 0 pendientes. Sin repetir navegador ni medir el tiempo humano.
- MONGO_URI_TEST ausente inicialmente. Configuración explícita por proceso, primario local rs0 verificado, base independiente con marca por prueba, cero bases cp_test_ al inicio y al final. Sin variable se comprobaron 12 aprobadas y 8 omitidas, 51 aserciones y código 0. Una URI con base fue rechazada antes de conectar en el control negativo (1). El MCP sin conexión preconfigurada activa se conectó directamente para conteos de solo lectura. Alcance de 3 tiendas, 30 productos, 5 categorías y 2 roles confirmado.
- Bun 1.3.11, bun test y bun test --coverage finales (0 cada uno), 20 aprobadas, 0 fallidas, 0 omitidas, 384 aserciones por ejecución. Cobertura de módulos de Backend y pruebas cargados, 94,27 % de funciones y 95,10 % de líneas. Sin cobertura instrumentada de Frontend. I07 confirmó 1000 productos y 10000 unidades, con rechazo de ambos excesos. I03–I05 comprobaron privacidad y revisiones obsoletas.
- Se corrigió tipado de ids en datos unitarios tras el primer typecheck parcial (2). Typecheck conjunto (0), build de Frontend (0, 677 módulos tras superar restricción de lectura de esbuild) y git diff --check (0). Sin defecto funcional reproducido ni cambios de producción. Auditoría repetida con red (1), dos avisos de mongodb 6.22.0, crítico SRV y moderado OIDC, sin esas configuraciones activas. Borrador de seguimiento en el reporte, sin actualización ni creación de Issue.
- Decisión humana pendiente de Diego, incluida medición de lista de diez productos en menos de 60 segundos, revisión del driver y auditoría independiente. Sin cambios de Docker, seed, datos habituales ni procesos existentes. Sin staging, commit, push, PR, merge o cierre de Issues.

## 2026-12-14 · Integración de QA y entrega local conjunta

GitHub MCP confirmó el [PR #51](https://github.com/Diegoalevq/compareprice/pull/51) integrado en develop. Diego publicó d22e78f y comunicó la auditoría favorable de ChatGPT sobre los cinco archivos. El intento de publicar el PR por GitHub MCP devolvió 403. Diego había autorizado excepcionalmente gh pr create y gh pr edit solo para ese PR. Se usó gh pr create y se contrastó por MCP el texto publicado. La rama feat/final-delivery comenzó limpia en 8048663bbafab89f6ec90bf02e0fe1a752f0dba7, igual que develop local y remoto. Trazabilidad funcional de #4 a #21, diseño #23, preparación #25 y seed #45. Sin nuevo Issue por instrucción del director.

Diego pidió agrupar en secuencia Reviewer/Seguridad, DevOps y Documentador para revisar riesgos, validar el despliegue sin afectar su demostración y preparar documentación y presentación. OpenAI Codex (GPT-6), skills qa-reviewer, setup-devops y documenter. La consolidación resume los registros históricos anteriores. Los modelos se atribuyen solo a las actuaciones que los identifican.

### Fases consolidadas

| Fase | Agente y rol | Herramienta y modelo documentado | Prompt resumido | Resultado | Intervención humana | Lección |
|---|---|---|---|---|---|---|
| Idea | Director y Setup | ChatGPT, GPT-6.2 en estructura inicial | Delimitar la comparación de compras en Panamá | Alcance académico y estructura base | Diego fijó stack y límites | Separar precio unitario de compra completa |
| Descubrimiento | Product Owner | Codex, modelo inicial sin confirmar | Traducir necesidades de dos roles a resultados medibles | Objetivo y escenarios de faltantes | Diego precisó módulos y fórmulas | Una tienda incompleta puede inducir a error |
| Requerimientos | Product Owner | Codex y revisión con ChatGPT, versión sin confirmar en esa auditoría | Precisar reglas y aceptación | 33 BR y 57 AC | Diego y ChatGPT revisaron cinco documentos | Casos numéricos aclaran redondeos |
| Backlog | Product Owner | Codex GPT-6, GitHub MCP | Publicar historias y dependencias autorizadas | #4–#21, 17 Must y 1 Should | Diego autorizó publicación y ajustó prioridades | Comprobar duplicados antes de publicar |
| UX/UI | Frontend | Codex GPT-6, Vite y Edge | Separar mantenimiento y consultas, mostrar estados y gráficos | Recorridos de ambos roles y revisión en varios anchos | Diego autorizó agrupar HU-01–10 y HU-11–18 | Una recarga de Vite podía descartar la sesión en memoria |
| Arquitectura | Arquitecto | Codex GPT-6, GitHub MCP | Acordar REST, modelo e integridad | 37 operaciones funcionales y una técnica, seis colecciones | Diego integró #24 | Resolver la dependencia de rs0 antes de Backend |
| Desarrollo | Backend y Frontend | Codex GPT-6, Bun, VS Code | Implementar HU-01–18 y carga simulada | API, SPA y seed idempotente | Diego reservó operaciones Git y revisó integraciones | Compartir contrato permitió agrupar trabajo de interfaz |
| Code review | Reviewer/Seguridad | Codex GPT-6, Git y avisos oficiales | Revisar BR, sesión, historial y dependencias | [Revisión independiente](code-review.md), dos avisos y dos observaciones bajas | Diego pidió conservar 6.22.0 temporalmente | Distinguir gravedad publicada y exposición de la configuración |
| Testing | QA | Codex GPT-6, Bun Test, rs0 y MongoDB MCP de lectura | Formalizar pruebas y cotejar criterios | 20 pruebas y 384 aserciones, matriz combinada | Diego autorizó QA y seguridad juntas, publicó el commit | Una salida 0 puede ocultar integraciones omitidas |
| Deployment | DevOps | Codex GPT-6, Docker Desktop y Compose | Validar tres servicios en copia aislada | SPA, API y primario saludables, seed repetible | Diego protegió procesos, datos y volumen habituales | Separar el proyecto y medir fases antes de afirmar tiempos |
| Feedback | Director, QA y Frontend | ChatGPT sin versión comunicada para la revisión externa, Codex GPT-6 | Contrastar entregas y documentar pendientes | Auditoría favorable comunicada para QA, medición humana pendiente | Diego pidió auditoría conjunta final | Separar evidencia técnica y prueba de uso |
| Mejoras | Documentador y DevOps | Codex GPT-6, Git y PowerShell | Consolidar arquitectura, instalación, riesgos y exposición | Guion, CSV y checklist locales | Director conserva aprobación y publicación | No atribuir a una rúbrica ausente criterios inferidos |

### Qué funcionó, qué no y cuánto tiempo ahorramos

La correspondencia entre historias, BR, criterios y PR facilitó reutilizar pruebas de API y recorridos de Edge. La agrupación acelerada permitió trabajar sobre un contrato común. El 403 de GitHub MCP requirió una excepción de CLI acotada. La recarga inicial de Recharts en desarrollo se corrigió en Frontend. El entorno restringido no pudo acceder al motor de Docker y se utilizó ejecución autorizada para comprobarlo. No existe una medición manual equivalente ni un registro comparable de horas. El ahorro de desarrollo no se puede cuantificar. Los tiempos de Docker miden operaciones de instalación.

### Control de calidad

- Revisión de los 55 commits alcanzables y del árbol de código, sin secretos identificados por los patrones aplicados. Dos avisos abiertos del driver, SRV crítico y OIDC medio, de exposición limitada. Se documentó 7.9.0 como mínimo para corregir ambos. No hubo migración mayor ni cambios en las reglas o módulos de producción.
- [Prueba Docker](checklist-entrega.md#verificación-de-despliegue) en copia temporal del código local. Descargas parciales 12,24 s, build 10,66 s, arranque saludable 17,53 s, seed 1,43 s. Segundo seed sin cambios. Se cotejaron 499 precios tras importar el CSV, login, catálogo, historial, comparación, lista y dashboard. Se retiraron solo recursos propios. No se acredita instalación completa inferior a diez minutos.
- Ronda final desde raíz con MONGO_URI_TEST explícita y bases propias en rs0. Bun 1.3.11, 20 de 20, 12 unitarias y 8 integraciones, 384 aserciones, cero fallos u omisiones (0). Cero bases cp_test_ restantes. Typecheck conjunto (0), build Frontend de 677 módulos (0), Compose config (0), manifiestos JSON y TOML válidos. La cobertura anterior de 95,10 % de líneas y 94,27 % de funciones corresponde a Backend y pruebas cargados. No se repitió porque no cambiaron los módulos medidos.
- Se conservaron la propuesta de arquitectura y las entradas originales. Se actualizaron referencias de estado en outcome, API, modelo y reporte. Se prepararon [guion y preguntas](../presentacion/guion.md) y [CSV](../presentacion/demo.csv). Sin capturas ni sección literal Entregar disponibles. Pendientes contraste con la rúbrica, medición humana, decisión de riesgo, auditoría y aprobación de Diego. Sin staging, commit, push, PR, merge ni gestión de Issues en esta intervención.

Verificación documental final de la entrega local. Se comprobaron 105 referencias Markdown locales, 33 identificadores distintos en la revisión, cinco láminas, diez preguntas y 240 segundos de guion. Las entradas históricas de esta bitácora siguen intactas. git diff --check dio 0. La validación de enlaces se limitó a destinos locales y anclas, sin verificar exhaustivamente URLs externas.

## 2026-12-14 · Documentador · Evidencia de uso y auditoría

OpenAI Codex (GPT-6), skill documenter, rama feat/final-delivery, HU-16 (#19). Diego solicitó actualizar exclusivamente siete documentos y comunicó la auditoría favorable de ChatGPT sobre los 20 archivos de entrega, sin defectos bloqueantes para la demostración local. La aprobación definitiva corresponde a Diego.

Diego midió 4 segundos desde la apertura de Prueba hasta identificar a Mercado Oeste. Meta inferior a 60 s alcanzada para el escenario solicitado de diez productos distintos. La [captura](../presentacion/capturas/ranking-prueba-uso.webp) acredita tres totales completos, Oeste USD 17.30, Norte USD 17.35 y Sur USD 17.55, sin empate y con ahorro de USD 0.25. El tiempo procede del informe humano. Se enlazaron las nueve capturas locales y se actualizó el guion. Quedan pendientes los dos avisos del driver, la rúbrica literal y la instalación completa desde cero. Los 41,85 s anteriores son parciales. Por indicación de Diego se omitieron pruebas automatizadas y builds en esta actualización documental.
