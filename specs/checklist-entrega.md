# Checklist de entrega · 14 de diciembre de 2026

Se revisaron los archivos del proyecto y la documentación disponible. No se encontró la sección literal «Entregar» del profesor. Esta lista corresponde a los encargos de Diego y las especificaciones del proyecto. **Pendiente contrastar con la rúbrica original.** Las marcas indican evidencia técnica y documental, sin implicar aprobación del director.

## Evidencias

- [x] [Repositorio](https://github.com/Diegoalevq/compareprice), [historial de develop](https://github.com/Diegoalevq/compareprice/commits/develop) y [PR #51](https://github.com/Diegoalevq/compareprice/pull/51) integrado. Rama local de entrega feat/final-delivery desde 8048663.
- [x] [Objetivo](outcome.md), [18 historias](backlog.md), [33 reglas](business-rules.md) y [57 criterios](acceptance-criteria.md).
- [x] [Arquitectura original y final](architecture.md), [API REST](api.md) y [modelo de seis colecciones](data-model.md).
- [x] [Reglas de agentes](../AGENTS.md), [configuración MCP](../.codex/config.toml) y [AI Development Log](ai-log.md) con fases, intervenciones y límites de medición.
- [x] [Backend](../backend/src/app.ts), [Frontend](../frontend/src/routes/AppRoutes.tsx), [seed](../backend/src/seed.ts) y [datos simulados](../backend/src/seed/data.ts) de 3 supermercados, 30 productos, 5 categorías y dos roles.
- [x] [Unitarias](../backend/tests/unit.test.ts), [integración](../backend/tests/integration.test.ts) y [matriz QA](test-report.md). Ronda final de 20 aprobadas, 384 aserciones, 0 fallidas y 0 omitidas. Evidencia combinada de 57 criterios. Typecheck y build satisfactorios.
- [x] [Revisión de seguridad BR-01–33 y borradores](code-review.md), sin actualizar el driver ni crear Issues.
- [x] [Compose](../docker-compose.yml), [Backend](../backend/Dockerfile), [Frontend](../frontend/Dockerfile), [Nginx](../frontend/nginx.conf), [filtro de contexto](../.dockerignore), [entorno raíz](../.env.example) y [entorno web](../frontend/.env.example).
- [x] [Instalación y uso](../README.md) y [registro de cambios](../CHANGELOG.md). Guía nativa documentada, sin repetir instalación nativa desde cero.
- [x] [Guion](../presentacion/guion.md) con cinco láminas, dos diagramas comparables, 240 s incluidos 90 s de demo, plan offline y diez preguntas. [CSV](../presentacion/demo.csv) comprobado en una copia del seed.

## Verificación de despliegue

Docker Desktop 29.5.3 (motor) y Compose 5.1.4. Copia temporal limpia de los archivos de construcción y fuentes del árbol local, sin node_modules, dist ni archivos .env habituales. Proyecto cpfin8048663a92 con MongoDB en 37091, API en 33091 y web en 35091, red propia y volumen nuevo. Se generaron secretos efímeros. No se clonó una versión publicada de estos cambios.

| Fase cronometrada | Segundos |
|---|---:|
| Descarga de oven/bun:1.3.11 y nginx:alpine, mongo:7 ya presente | 12,24 |
| docker compose build | 10,66 |
| docker compose up -d --wait hasta tres servicios saludables | 17,53 |
| Primer seed explícito | 1,43 |
| **Suma de tiempos de ejecución sin redondeos intermedios** | **41,85** |

Medición parcial de comandos con cronómetro de PowerShell. Excluye preparación del host, copia, creación de credenciales, descarga de MongoDB, pausas y comprobaciones posteriores. La meta de instalación completa inferior a diez minutos queda sin certificar.

- Segundo seed con salida 0 y mensaje de carga sin cambios. Health, CORS, ruta SPA /lists, URL pública compilada, login administrativo y registro, login y perfil de consumidor verificados por HTTP. Se revisaron las variables e historial de construcción de las imágenes y el JS principal sin detectar los secretos efímeros.
- 499 precios idénticos antes y después de importar el CSV de demo. Dos filas procesadas, una aceptada y una rechazada por precio cero en fila 3. Pasta con dos mínimos, ahorro 25 centavos y seis puntos por tienda. Lista con totales 30 y 31 centavos, una tienda incompleta y ahorro 1. Dashboard con 29 productos con datos y 499 observaciones.
- Se retiraron contenedores, imágenes del proyecto, red, volumen temporal propio y copia. MongoDB habitual continuó saludable. No se ejecutó el seed en la base de Diego. Las imágenes base compartidas quedaron en caché.

## Evidencia de uso

- [x] [Medición humana](test-report.md#metas-y-prueba-de-uso) del 14 de diciembre de 2026. Diego comunicó 4 s para el escenario de diez productos distintos. La [clasificación de Prueba](../presentacion/capturas/ranking-prueba-uso.webp) confirma Mercado Oeste como ganador sin empate y USD 0.25 de ahorro.
- [x] Nueve capturas WebP disponibles en el [plan de respaldo](../presentacion/guion.md), incluido el [dashboard](../presentacion/capturas/dashboard.webp).

## Pendientes para Diego

- [ ] Aportar la rúbrica y cotejar este checklist.
- [ ] Ensayar el recorrido y comprobar el acceso offline a las capturas.
- [ ] Medir una instalación completa desde un equipo sin imágenes si se quiere acreditar la meta de diez minutos.
- [ ] Decidir sobre los avisos SRV y OIDC y autorizar por separado cualquier migración mayor.
- [ ] Auditar los cambios locales y decidir publicación e integración mediante el flujo de PR del proyecto.
