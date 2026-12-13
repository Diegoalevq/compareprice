# Bitácora de desarrollo agéntico

Una entrada por tarea. Registrar únicamente resultados comprobados y decisiones humanas reales.

| Fecha | Agente/rol | Herramienta y modelo | Prompt resumido | Resultado | Decisión humana | Correcciones humanas |
|---|---|---|---|---|---|---|
| 2026-12-12 | Setup | ChatGPT / GPT-6.2; Python, Git local, consulta documental web | Inicializar estructura, reglas, skills, MCP y Git | Estructura y configuración generadas; Git inicializado y ramas verificadas en el entorno de entrega. En esa etapa, el repositorio aún no se había publicado en GitHub. Bun y Docker no disponibles en el entorno; pruebas no ejecutadas y aún no existen. MCP GitHub configurado para Issues/PR; MCP MongoDB para inspección de colecciones en solo lectura; ninguno ejecutado ni conectado. | Diego definió stack, alcance y reglas; la revisión del Setup quedó pendiente en esa etapa. | Ninguna comunicada todavía. |
| 2026-12-12 | Setup | OpenAI Codex / modelo pendiente de confirmación humana | Migrar las siete skills, los servidores MCP y la guía de desarrollo al entorno de Codex (#1). | Siete skills de 18 líneas con YAML válido. TOML validado y ambos servidores habilitados al cargar la configuración directamente en la CLI. GitHub MCP para Issues y PR y MongoDB MCP para consultar colecciones en solo lectura. En la sesión de migración quedaron las conexiones sin verificar por ausencia de ambas variables en la sesión. Issue abierto confirmado con gh. bun test terminó con código 1 por ausencia de pruebas. | Diego decidió sustituir Cursor por ChatGPT + Codex + Visual Studio Code. | Pendientes al finalizar la migración. |
| 2026-12-12 | Setup | OpenAI Codex / modelo pendiente de confirmación humana | Validar GitHub MCP y documentar las verificaciones del director en `feat/setup-codex` (#1). | Ambos MCP respondieron a consultas de lectura. El Issue #1 sigue abierto. La ejecución de `bun test` no encontró pruebas. | Diego confirmó el entorno. En ese momento quedaban pendientes la revisión y la aprobación. | Diego resolvió el conflicto del puerto 27017 y corrigió temporalmente la autenticación de GitHub. |
| 2026-12-13 | Setup | OpenAI Codex / modelo exacto pendiente de confirmación humana | Corregir la documentación del Issue #1 tras la revisión técnica. | Se unificó la tabla y se confirmó que `bun.lock` está preparado en el área de staging de Git. | Diego revisó y aprobó la configuración técnica. Siguen pendientes la aprobación definitiva, el commit y la integración mediante Pull Request. | Diego confirmó ChatGPT / GPT-6.2 para la estructura inicial y solicitó revisar los modelos de Codex, el estado de `bun.lock` y el formato de la tabla. |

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
