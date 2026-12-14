# Registro de cambios

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/). Las fechas indican hitos de Git. No hay etiquetas de publicación. El manifiesto declara 0.1.0 desde la estructura inicial.

## Sin publicar

### Añadido

- 2026-12-12 · Estructura de workspaces, reglas, skills y MongoDB local (80920d1).
- 2026-12-13 · Especificación funcional, 18 historias, 33 reglas, 57 criterios, arquitectura, contrato y modelo de datos (PR #22 y #24). Registro público (PR #27).
- 2026-12-14 · Login, permisos, catálogo, establecimientos, precios, importación, historial, comparador, listas y dashboard (PR #28–#44). Carga inicial idempotente (PR #46).
- 2026-12-14 · Interfaz de administración y consumo con gráficos (PR #48–#50). Suite de 20 pruebas y matriz de aceptación (PR #51).
- Trabajo local de entrega · Dockerfiles y Compose de tres servicios, guía de instalación, revisión independiente, checklist y guion.

### Cambiado

- 2026-12-13 · Migración del entorno de agentes a ChatGPT, OpenAI Codex y VS Code, siete skills y dos MCP (PR #2). Paso de MongoDB standalone a rs0 con volumen persistente (PR #26).
- Trabajo local de entrega · Servicio de producción de la SPA con Nginx y seed explícito disponible mediante Bun.

### Seguridad

- Persisten dos [avisos del driver MongoDB](specs/code-review.md). La decisión sobre la migración mayor sigue pendiente.
