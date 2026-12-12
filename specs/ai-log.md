# Bitácora de desarrollo agéntico

Una entrada por tarea. Registrar únicamente resultados comprobados y decisiones humanas reales.

| Fecha | Agente/rol | Herramienta y modelo | Prompt resumido | Resultado | Decisión humana | Correcciones humanas |
|---|---|---|---|---|---|---|
| 2026-12-12 | Setup | ChatGPT / GPT-6.2; Python, Git local, consulta documental web | Inicializar estructura, reglas, skills, MCP y Git | Estructura y configuración generadas; Git inicializado y ramas verificadas en el entorno de entrega. GitHub sin publicar: conector no ofrece creación de repositorios. Bun y Docker no disponibles en el entorno; pruebas no ejecutadas y aún no existen. MCP GitHub configurado para Issues/PR; MCP MongoDB para inspección de colecciones en solo lectura; ninguno ejecutado ni conectado. | Diego definió stack, alcance y reglas; revisión del setup pendiente. | Ninguna comunicada todavía. |

## Decisiones del agente pendientes de revisión
- Siete skills para nueve roles: Setup + DevOps y QA + Reviewer/Seguridad comparten skill; los roles siguen separados.
- Única excepción a commit directo en main: commit inicial sin Issue solicitado explícitamente.
- develop es base de trabajo y main de entregas; repositorio remoto privado sugerido por defecto.
- Skills en subcarpetas SKILL.md para detección por Cursor.
- MongoDB local con puerto ligado a localhost y volumen persistente; Compose solo inicia MongoDB en esta fase. API y frontend todavía sin implementación.
- MCP remoto oficial de GitHub por token de entorno y MCP MongoDB de solo lectura por npx. Configuración contrastada con documentación pública, no validada en ejecución.
- Se añadió package.json raíz para workspaces; lockfile pendiente de bun install.
