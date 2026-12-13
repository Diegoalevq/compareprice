# Backlog funcional · ComparePrice

El milestone indica cuándo se espera completar la función. En **Sprint 1 – Base y API** se verifica el comportamiento mediante la API. En **Sprint 2 – UI y Dashboard** se integran las vistas de los siete módulos y se completan las consultas y comparaciones. El trabajo previo puede comenzar antes. **Sprint 3 – Calidad y entrega** se reserva para validación, seguridad y preparación de la entrega, sin historias nuevas.

Must indica prioridad esencial y Should indica prioridad secundaria dentro del alcance. S, M y L estiman esfuerzo relativo de menor a mayor. Las dependencias son directas. Cada historia remite a las [reglas](business-rules.md) y a sus [criterios](acceptance-criteria.md).

## HU-01 · Registro público

Como consumidor quiero registrarme para acceder con mi propia cuenta.

- Módulo: Usuarios
- Prioridad: Must
- Estimación: M
- Dependencias: Ninguna
- Milestone: Sprint 1 – Base y API
- Agentes: agent:backend, agent:frontend, agent:qa
- Reglas: BR-01, BR-02
- Criterios: AC-HU-01-01, AC-HU-01-02, AC-HU-01-03

## HU-02 · Inicio de sesión

Como usuario registrado quiero iniciar sesión para acceder a mis funciones.

- Módulo: Usuarios
- Prioridad: Must
- Estimación: S
- Dependencias: HU-01
- Milestone: Sprint 1 – Base y API
- Agentes: agent:backend, agent:frontend, agent:qa
- Reglas: BR-01, BR-02
- Criterios: AC-HU-02-01, AC-HU-02-02

## HU-03 · Autorización por rol

Como administrador quiero restringir el mantenimiento a cuentas administrativas para proteger la información compartida.

- Módulo: Usuarios
- Prioridad: Must
- Estimación: M
- Dependencias: HU-02
- Milestone: Sprint 1 – Base y API
- Agentes: agent:backend, agent:frontend, agent:qa
- Reglas: BR-02, BR-03, BR-04, BR-05
- Criterios: AC-HU-03-01, AC-HU-03-02, AC-HU-03-03

## HU-04 · Gestión de categorías

Como administrador quiero crear, consultar, editar y eliminar categorías para organizar el catálogo.

- Módulo: Productos
- Prioridad: Must
- Estimación: S
- Dependencias: HU-03
- Milestone: Sprint 1 – Base y API
- Agentes: agent:backend, agent:frontend, agent:qa
- Reglas: BR-03, BR-04, BR-06
- Criterios: AC-HU-04-01, AC-HU-04-02, AC-HU-04-03

## HU-05 · Mantenimiento de productos

Como administrador quiero crear, consultar, editar y eliminar productos con nombres inequívocos para mantener el catálogo actualizado.

- Módulo: Productos
- Prioridad: Must
- Estimación: M
- Dependencias: HU-04
- Milestone: Sprint 1 – Base y API
- Agentes: agent:backend, agent:frontend, agent:qa
- Reglas: BR-03, BR-04, BR-06, BR-09, BR-10
- Criterios: AC-HU-05-01, AC-HU-05-02, AC-HU-05-03, AC-HU-05-04

## HU-06 · Consulta del catálogo

Como consumidor quiero buscar productos y filtrar por categoría para encontrar los que necesito.

- Módulo: Productos
- Prioridad: Must
- Estimación: M
- Dependencias: HU-05
- Milestone: Sprint 2 – UI y Dashboard
- Agentes: agent:backend, agent:frontend, agent:qa
- Reglas: BR-05, BR-06, BR-07
- Criterios: AC-HU-06-01, AC-HU-06-02

## HU-07 · Gestión de supermercados y sucursales

Como administrador quiero mantener supermercados con nombres únicos y gestionar sus sucursales para identificar dónde se ofrecen los productos.

- Módulo: Establecimientos
- Prioridad: Must
- Estimación: M
- Dependencias: HU-03
- Milestone: Sprint 1 – Base y API
- Agentes: agent:backend, agent:frontend, agent:qa
- Reglas: BR-03, BR-04, BR-08, BR-10
- Criterios: AC-HU-07-01, AC-HU-07-02, AC-HU-07-03, AC-HU-07-04

## HU-08 · Consulta de establecimientos

Como consumidor quiero consultar supermercados con sus sucursales para conocer los establecimientos disponibles.

- Módulo: Establecimientos
- Prioridad: Should
- Estimación: S
- Dependencias: HU-07
- Milestone: Sprint 2 – UI y Dashboard
- Agentes: agent:backend, agent:frontend, agent:qa
- Reglas: BR-05, BR-08
- Criterios: AC-HU-08-01, AC-HU-08-02

## HU-09 · Mantenimiento manual de precios

Como administrador quiero registrar, corregir y eliminar precios por fecha para mantener información vigente e histórica.

- Módulo: Precios
- Prioridad: Must
- Estimación: M
- Dependencias: HU-05, HU-07
- Milestone: Sprint 1 – Base y API
- Agentes: agent:backend, agent:frontend, agent:qa
- Reglas: BR-03, BR-04, BR-08, BR-11, BR-12, BR-13, BR-14, BR-15
- Criterios: AC-HU-09-01, AC-HU-09-02, AC-HU-09-03, AC-HU-09-04

## HU-10 · Importación CSV

Como administrador quiero importar precios por CSV usando nombres exactos y revisar rechazos para actualizar varios precios en una operación.

- Módulo: Precios
- Prioridad: Must
- Estimación: L
- Dependencias: HU-09
- Milestone: Sprint 1 – Base y API
- Agentes: agent:backend, agent:frontend, agent:qa
- Reglas: BR-03, BR-04, BR-06, BR-08, BR-11, BR-12, BR-13, BR-29, BR-30, BR-31, BR-32, BR-33
- Criterios: AC-HU-10-01, AC-HU-10-02, AC-HU-10-03, AC-HU-10-04

## HU-11 · Historial de precios

Como consumidor quiero consultar precios por producto, supermercado y periodo para conocer su evolución.

- Módulo: Precios
- Prioridad: Must
- Estimación: M
- Dependencias: HU-09
- Milestone: Sprint 2 – UI y Dashboard
- Agentes: agent:backend, agent:frontend, agent:qa
- Reglas: BR-05, BR-11, BR-13, BR-14, BR-24, BR-25, BR-26
- Criterios: AC-HU-11-01, AC-HU-11-02, AC-HU-11-03

## HU-12 · Comparación de precios vigentes

Como consumidor quiero comparar precios por supermercado para identificar las opciones más económicas.

- Módulo: Comparador
- Prioridad: Must
- Estimación: M
- Dependencias: HU-06, HU-07, HU-09
- Milestone: Sprint 2 – UI y Dashboard
- Agentes: agent:backend, agent:frontend, agent:qa
- Reglas: BR-05, BR-08, BR-11, BR-14, BR-15, BR-16
- Criterios: AC-HU-12-01, AC-HU-12-02, AC-HU-12-03

## HU-13 · Ahorro por producto

Como consumidor quiero consultar la diferencia entre precios extremos para estimar cuánto puedo ahorrar por unidad.

- Módulo: Comparador
- Prioridad: Must
- Estimación: S
- Dependencias: HU-12
- Milestone: Sprint 2 – UI y Dashboard
- Agentes: agent:backend, agent:frontend, agent:qa
- Reglas: BR-05, BR-11, BR-15, BR-16, BR-17
- Criterios: AC-HU-13-01, AC-HU-13-02, AC-HU-13-03

## HU-14 · Listas personales

Como consumidor quiero crear, consultar, renombrar y eliminar mis listas para organizar mis compras en privado.

- Módulo: Listas de compras
- Prioridad: Must
- Estimación: M
- Dependencias: HU-03
- Milestone: Sprint 1 – Base y API
- Agentes: agent:backend, agent:frontend, agent:qa
- Reglas: BR-03, BR-05, BR-18, BR-20
- Criterios: AC-HU-14-01, AC-HU-14-02, AC-HU-14-03

## HU-15 · Contenido de la lista

Como consumidor quiero agregar y retirar productos y ajustar cantidades para preparar mi compra.

- Módulo: Listas de compras
- Prioridad: Must
- Estimación: M
- Dependencias: HU-06, HU-14
- Milestone: Sprint 2 – UI y Dashboard
- Agentes: agent:backend, agent:frontend, agent:qa
- Reglas: BR-05, BR-09, BR-18, BR-19
- Criterios: AC-HU-15-01, AC-HU-15-02, AC-HU-15-03

## HU-16 · Comparación de listas

Como consumidor quiero comparar totales y ahorro de mi lista para elegir dónde comprarla completa.

- Módulo: Listas de compras
- Prioridad: Must
- Estimación: L
- Dependencias: HU-12, HU-15
- Milestone: Sprint 2 – UI y Dashboard
- Agentes: agent:backend, agent:frontend, agent:qa
- Reglas: BR-05, BR-11, BR-14, BR-15, BR-19, BR-20, BR-21, BR-22, BR-23
- Criterios: AC-HU-16-01, AC-HU-16-02, AC-HU-16-03, AC-HU-16-04

## HU-17 · Indicadores y gráficos comparativos

Como consumidor quiero filtrar indicadores y barras de precios para comparar establecimientos para los productos de interés.

- Módulo: Dashboard
- Prioridad: Must
- Estimación: L
- Dependencias: HU-11, HU-12
- Milestone: Sprint 2 – UI y Dashboard
- Agentes: agent:backend, agent:frontend, agent:qa
- Reglas: BR-05, BR-11, BR-14, BR-15, BR-24, BR-25, BR-26, BR-27, BR-28
- Criterios: AC-HU-17-01, AC-HU-17-02, AC-HU-17-03

## HU-18 · Gráficos históricos y variación

Como consumidor quiero ver series y variaciones porcentuales filtradas para identificar aumentos y reducciones.

- Módulo: Dashboard
- Prioridad: Must
- Estimación: M
- Dependencias: HU-17
- Milestone: Sprint 2 – UI y Dashboard
- Agentes: agent:backend, agent:frontend, agent:qa
- Reglas: BR-05, BR-11, BR-14, BR-24, BR-25, BR-26, BR-27, BR-28
- Criterios: AC-HU-18-01, AC-HU-18-02, AC-HU-18-03, AC-HU-18-04

## Trazabilidad en GitHub

| Historia | Título | Issue | URL | Prioridad | Milestone |
|---|---|---|---|---|---|
| HU-01 | Registro público | #4 | <https://github.com/Diegoalevq/compareprice/issues/4> | Must | Sprint 1 – Base y API |
| HU-02 | Inicio de sesión | #5 | <https://github.com/Diegoalevq/compareprice/issues/5> | Must | Sprint 1 – Base y API |
| HU-03 | Autorización por rol | #6 | <https://github.com/Diegoalevq/compareprice/issues/6> | Must | Sprint 1 – Base y API |
| HU-04 | Gestión de categorías | #7 | <https://github.com/Diegoalevq/compareprice/issues/7> | Must | Sprint 1 – Base y API |
| HU-05 | Mantenimiento de productos | #8 | <https://github.com/Diegoalevq/compareprice/issues/8> | Must | Sprint 1 – Base y API |
| HU-06 | Consulta del catálogo | #9 | <https://github.com/Diegoalevq/compareprice/issues/9> | Must | Sprint 2 – UI y Dashboard |
| HU-07 | Gestión de supermercados y sucursales | #10 | <https://github.com/Diegoalevq/compareprice/issues/10> | Must | Sprint 1 – Base y API |
| HU-08 | Consulta de establecimientos | #11 | <https://github.com/Diegoalevq/compareprice/issues/11> | Should | Sprint 2 – UI y Dashboard |
| HU-09 | Mantenimiento manual de precios | #12 | <https://github.com/Diegoalevq/compareprice/issues/12> | Must | Sprint 1 – Base y API |
| HU-10 | Importación CSV | #13 | <https://github.com/Diegoalevq/compareprice/issues/13> | Must | Sprint 1 – Base y API |
| HU-11 | Historial de precios | #14 | <https://github.com/Diegoalevq/compareprice/issues/14> | Must | Sprint 2 – UI y Dashboard |
| HU-12 | Comparación de precios vigentes | #15 | <https://github.com/Diegoalevq/compareprice/issues/15> | Must | Sprint 2 – UI y Dashboard |
| HU-13 | Ahorro por producto | #16 | <https://github.com/Diegoalevq/compareprice/issues/16> | Must | Sprint 2 – UI y Dashboard |
| HU-14 | Listas personales | #17 | <https://github.com/Diegoalevq/compareprice/issues/17> | Must | Sprint 1 – Base y API |
| HU-15 | Contenido de la lista | #18 | <https://github.com/Diegoalevq/compareprice/issues/18> | Must | Sprint 2 – UI y Dashboard |
| HU-16 | Comparación de listas | #19 | <https://github.com/Diegoalevq/compareprice/issues/19> | Must | Sprint 2 – UI y Dashboard |
| HU-17 | Indicadores y gráficos comparativos | #20 | <https://github.com/Diegoalevq/compareprice/issues/20> | Must | Sprint 2 – UI y Dashboard |
| HU-18 | Gráficos históricos y variación | #21 | <https://github.com/Diegoalevq/compareprice/issues/21> | Must | Sprint 2 – UI y Dashboard |
