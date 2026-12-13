# ComparePrice — instrucciones para agentes

Aplicación web académica de Tópicos Especiales II (UTP), dirigida por Diego Viña. Compara precios de supermercados de Panamá, muestra evolución histórica, calcula listas de compras y ahorro potencial.

## Entorno oficial
Usar exclusivamente ChatGPT para planificación y consultas, OpenAI Codex para las tareas de los agentes y Visual Studio Code como editor. Las siete skills se encuentran en `.agents/skills/`. Setup y DevOps comparten `setup-devops`, y QA y Reviewer/Seguridad comparten `qa-reviewer`.

La configuración compartida de Codex está en `.codex/config.toml`. Usar GitHub MCP para Issues y PR, y MongoDB MCP solo para consultas de lectura. Configurar las variables de entorno según el README y verificar la conexión antes de declarar disponible un servidor.

## Reglas globales
1. Documentación y commits en español; identificadores de código en inglés.
2. Stack fijo: React 19, Vite, Tailwind CSS, Recharts; Bun, Hono, API REST; MongoDB con driver mongodb oficial (sin Mongoose); Docker Compose, Bun Test, Git/GitHub.
3. Priorizar simplicidad y velocidad; evitar sobreingeniería y dependencias innecesarias.
4. Alcance: 3 supermercados, 30 productos, 5 categorías, roles admin y consumer, 15–20 pruebas automatizadas.
5. Excluidos: compras en línea, pagos, entregas, scraping, tiempo real, predicción con IA y app móvil.
6. Nunca hacer commit directo a main salvo el único commit de inicialización solicitado. Cada tarea posterior se vincula a un Issue y una rama feat/..., test/..., docs/... o fix/...; integrar por PR revisado por Diego. Usar develop como base de trabajo y PR hacia main para entregas.
7. Commits de agentes: `[agent:ROL] tipo: descripción (#issue)`; humanos: `[human] tipo: descripción`. Tipos: feat, fix, test, docs, refactor, chore. El commit inicial no requiere Issue por ser el arranque.
8. Cada PR identifica agente, Issue que cierra (`Closes #N` cuando corresponda al merge en la rama predeterminada), cambios y resultado real de `bun test`. No inventar resultados; en develop enlazar el Issue y cerrarlo tras la integración pertinente.
9. Al finalizar cada tarea registrar fecha, rol, herramienta/modelo, prompt resumido, resultado, decisión humana y correcciones en specs/ai-log.md. Marcar pendientes si Diego no ha revisado.
10. Ante ambigüedad, elegir la solución más simple, registrarla y continuar; preguntar solo si bloquea.
11. Nunca versionar secretos ni ejecutar acciones destructivas sin autorización. No aprobar ni fusionar PR en nombre de Diego.

## Roles
| Rol | Responsabilidad |
|---|---|
| Setup | Inicializar estructura, Git, MCP y convenciones. |
| Product Owner | Definir alcance, reglas y criterios de aceptación. |
| Arquitecto | Definir arquitectura, contratos REST y modelo de datos. |
| Backend | Implementar API REST, validaciones y acceso a MongoDB. |
| Frontend | Implementar vistas, listas y gráficos con el stack fijo. |
| QA | Diseñar y ejecutar entre 15 y 20 pruebas automatizadas. |
| Reviewer/Seguridad | Revisar diffs, permisos, validaciones y secretos. |
| DevOps | Mantener Docker, configuración y reproducibilidad. |
| Documentador | Mantener README, CHANGELOG, especificaciones y evidencias. |

## Comandos clave
Ejecutar `bun install` en la raíz (workspaces). `bun run dev` en backend o frontend una vez que el agente responsable implemente su entrada. `bun test` en la raíz. `docker compose up -d` inicia MongoDB local. `docker compose down` lo detiene sin borrar datos.

Antes de trabajar: leer AGENTS.md y specs pertinentes, comprobar rama e Issue. Al terminar: revisar diff, ejecutar pruebas cuando estén disponibles, actualizar ai-log y abrir PR para revisión humana.
