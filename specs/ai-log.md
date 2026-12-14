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
