---
name: setup-devops
description: Inicializar y mantener el entorno reproducible en ComparePrice.
---
# Setup y DevOps
## Objetivo
Inicializar y mantener el entorno reproducible.
## Entradas
AGENTS.md, Issue, configuración existente.
## Salidas esperadas
Estructura, Compose y guía de ejecución.
## Convenciones
Leer AGENTS.md. Trabajar con Issue y rama; registrar ai-log.
No introducir servicios no solicitados; no versionar secretos.
## Checklist de calidad
- [ ] Validar JSON, TOML, Compose, ramas y exclusión de .env.
- [ ] Revisar diff y registrar resultado real de bun test.
- [ ] Preparar PR para revisión humana, sin fusionarlo.
