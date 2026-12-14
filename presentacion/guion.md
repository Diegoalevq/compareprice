# ComparePrice · Guion de cuatro minutos

Cinco láminas. Tiempo total de 240 s = 35 + 35 + 35 + 35 + 100. La demostración ocupa 90 de los últimos 100 segundos. Las notas de ensayo y las preguntas quedan fuera de la proyección.

## Lámina 1 · ¿Dónde cuesta menos mi compra? · 0:00–0:35

**En pantalla** — Dos arroces y una leche. Un precio suelto puede engañar. ¿Cómo acelerar el desarrollo con IA multiagente sin sacrificar calidad?

**Para exponer** — «En Panamá podemos encontrar el arroz más barato en una tienda que ni siquiera tiene precio para la leche. Si sumamos solo lo disponible, esa tienda parece ganar. ComparePrice responde una pregunta más útil. ¿Dónde cuesta menos la compra completa y cuánto ahorraría? Para construirlo dividimos el trabajo entre agentes con responsabilidades concretas. La pregunta del curso es cómo acelerar el desarrollo con IA multiagente sin sacrificar calidad. Les voy a mostrar cómo comprobamos las decisiones.»

## Lámina 2 · Arquitectura original y final · 0:35–1:10

**Diseño original · PR #24**

```mermaid
flowchart LR
  F["Vite :5173"] --> R["React 19"]
  R --> A["Bun y Hono :3000"]
  A --> M[("MongoDB 7 · rs0")]
```

**Entrega local**

```mermaid
flowchart LR
  F["Vite → Nginx :5173"] --> R["React Router y Recharts"]
  R -->|Fetch y JWT| A["Hono, Zod y servicios :3000"]
  A --> M[("mongodb · alias mongo · rs0")]
```

**Para exponer** — «Conservamos las tres capas y el contrato REST. En desarrollo, Vite sirve React. En la entrega, Vite compila y Nginx devuelve la aplicación incluso al abrir una ruta interna. React Router organiza las vistas. La API valida la identidad y consulta el rol en cada solicitud. MongoDB funciona como replica set de un nodo para que un borrado y sus dependencias puedan revertirse juntos. Un solo nodo no ofrece redundancia.»

## Lámina 3 · AI Development Log · 1:10–1:45

**En pantalla** — 9 roles · 7 skills · 2 MCP · 18 historias · 33 reglas · 57 criterios.

**Para exponer** — «Diego fijó el alcance. Usamos ChatGPT para planificar y Codex con Visual Studio Code para ejecutar tareas. Product Owner y Arquitecto definieron reglas y contratos. Backend y Frontend implementaron las historias. QA y Seguridad verificaron los límites. Setup, DevOps y Documentación prepararon el entorno y las evidencias. GitHub MCP dio trazabilidad y MongoDB MCP permitió consultas de solo lectura. Agrupamos historias para llegar a tiempo y mantuvimos la revisión humana. La bitácora registra también los errores.»

## Lámina 4 · Cuatro evidencias de entrega · 1:45–2:20

1. [Repositorio](https://github.com/Diegoalevq/compareprice) · rama test/qa-security, commit d22e78f y [PR #51](https://github.com/Diegoalevq/compareprice/pull/51) integrado en develop.
2. [Especificaciones](../specs/acceptance-criteria.md) · 57 criterios verificados con evidencia combinada.
3. [Modelo](../specs/data-model.md) · 6 colecciones, sucursales y líneas embebidas.
4. [QA](../specs/test-report.md) · 12 unitarias + 8 integraciones, 384 aserciones.

**Para exponer** — «La rama de QA y su commit se pueden seguir hasta el PR 51. Cada historia tiene criterios verificables. El modelo impide duplicar el precio de un producto en una tienda para una misma fecha. Las veinte pruebas pasaron y las integraciones utilizaron bases temporales. Combinamos esos resultados con recorridos anteriores de interfaz. La cobertura fue 95,10 % de líneas y 94,27 % de funciones en módulos cargados de Backend y pruebas.»

## Lámina 5 · Demostración y conclusiones · 2:20–4:00

**En pantalla** — Datos simulados · Mercado Norte USD 0.30 · Mercado Sur USD 0.31 · Oeste incompleto.

| Reloj | Duración | Acción y texto para exponer |
|---|---:|---|
| 2:20–2:30 | 10 s | Iniciar sesión administrativa. «El administrador mantiene el catálogo y los precios». |
| 2:30–2:45 | 15 s | En Precios importar [demo.csv](demo.csv). «Una fila aceptada y otra rechazada. La fila 3 tiene precio cero». |
| 2:45–2:55 | 10 s | Salir e iniciar sesión de consumidor. «Ahora consulto mis propias listas». |
| 2:55–3:08 | 13 s | Buscar Pasta Isluna 500 g y comparar. «Norte y Sur empatan en USD 1.50. Oeste cobra 1.75. Ahorro 0.25». |
| 3:08–3:19 | 11 s | Abrir Ver historial. «Seis observaciones por tienda. En Norte la variación es −3.23 %». |
| 3:19–3:39 | 20 s | Mis listas → Demo → Comparar. «Dos arroces y una leche. Norte gana con 30 centavos frente a 31 de Sur. Ahorraría un centavo. Oeste queda fuera porque falta el precio de la leche». |
| 3:39–3:50 | 11 s | Abrir Dashboard. «Tenemos 499 observaciones y 29 productos con precios. El cacao está en el catálogo sin precio». |
| 3:50–4:00 | 10 s | «La IA ayudó a dividir el trabajo. Las pruebas hicieron verificables los resultados. Quedan la medición humana y dos avisos del driver». |

**Notas de ensayo, sin láminas adicionales**

- Usa una instalación de demostración independiente con el seed original. Antes del ensayo crea un consumidor y guarda la lista Demo con dos unidades de Arroz Isluna 1 kg y una de Leche Pradera Azul 1 L. Ten las cuentas en un gestor privado. No proyectes datos de acceso.
- El CSV repite el valor de Mercado Norte del 15 de junio de 2025 y rechaza el cero de Sur. Se cotejaron los 499 registros antes y después en la copia aislada. Una importación puede renovar revisiones. No usar sobre precios personalizados. La medición de diez productos es un ejercicio aparte.
- **Plan B sin internet.** Arranca y prueba los servicios antes de salir, conserva las imágenes locales y abre la app desde localhost. Deja el CSV, la bitácora, los diagramas y el informe abiertos en VS Code. Si falla GitHub, muestra `git log --oneline --decorate -5`. Si falla la app, conserva los 90 s y abre las capturas locales en orden. Muestra [inicio](capturas/inicio.webp), [administración](capturas/admin-productos.webp) e [importación](capturas/importacion-csv.webp). Explica el cambio de rol y pasa al [comparador](capturas/comparador.webp), [historial](capturas/historial.webp), [lista](capturas/lista-compras.webp), [clasificación con faltantes](capturas/ranking-incompleto.webp) y [dashboard](capturas/dashboard.webp). Para la conclusión usa la [clasificación de Prueba](capturas/ranking-prueba-uso.webp), del ejercicio separado de diez productos.

**Diez preguntas para el turno de consultas**

1. **¿Cómo saben que la IA ahorró tiempo?** Agrupamos historias y reutilizamos especificaciones. No medimos una implementación manual equivalente.
2. **¿Quién aprobó las decisiones?** Diego dirige la revisión e integración. La aprobación de la entrega final sigue pendiente.
3. **¿Por qué MongoDB con replica set?** Las transacciones multidocumento protegen dependencias como producto y precios.
4. **¿Cómo evitan errores monetarios?** Usamos centavos enteros y redondeamos la variación con aritmética entera.
5. **¿Qué pasa si hay empate o faltantes?** Se destacan todos los mínimos completos y se enumeran faltantes sin total parcial.
6. **¿Qué ocurre si el CSV repite una fecha?** La última fila válida actualiza la clave producto, tienda y fecha. Los rechazos conservan fila y motivo.
7. **¿Cómo protegen las listas?** JWT verificado, rol vigente y consultas por propietario. Una lista ajena devuelve el mismo 404 que una inexistente.
8. **¿Cómo aíslan las integraciones?** Cada caso comprueba rs0, usa nombre único y verifica la marca de propiedad antes de eliminar su base.
9. **¿Qué riesgos siguen abiertos?** Dos avisos del driver en SRV y OIDC. No usamos esas configuraciones. Falta evaluar la migración a 7.9.0 o posterior.
10. **¿Ya lograron comparar en menos de un minuto?** Sí. El 14 de diciembre Diego comunicó 4 segundos desde que abrió Prueba hasta identificar a Mercado Oeste, ganador con USD 17.30. La captura acredita el ranking. El tiempo es una medición humana.
