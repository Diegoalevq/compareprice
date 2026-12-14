# Informe de QA y seguridad de ComparePrice

14 de diciembre de 2026 · OpenAI Codex GPT-6 · QA y Reviewer/Seguridad · `test/qa-security` desde `2ad4477` · HU-01 a HU-18 (#4–#21).

## Resumen ejecutivo

Pasaron las 20 pruebas permanentes, 12 unitarias y 8 integraciones. Los 57 criterios tienen evidencia favorable al combinar la suite, la inspección y las comprobaciones anteriores. Cero fallidos y cero pendientes en la matriz. La prueba de uso alcanzó la meta de tiempo. Sigue pendiente la aprobación final de Diego. Hay dos avisos del driver de MongoDB que requieren seguimiento. No se reprodujeron defectos funcionales ni se cambiaron reglas, dependencias o código de producción.

## Reproducción y resultados

Desde la raíz en PowerShell, con Bun 1.3.11, workspaces instalados y el primario local de rs0 disponible, seguir el [README](../README.md#pruebas-y-cobertura).

```powershell
$env:MONGO_URI_TEST = 'mongodb://127.0.0.1:27017/?replicaSet=rs0&directConnection=true'
bun test
bun test --coverage
bun run typecheck
bun run --cwd frontend build
bun audit
git diff --check
```

| Ejecución final | Código | Aprobadas | Fallidas | Omitidas | Aserciones |
|---|---:|---:|---:|---:|---:|
| bun test | 0 | 20 | 0 | 0 | 384 |
| bun test --coverage | 0 | 20 | 0 | 0 | 384 |
| Control sin MONGO_URI_TEST | 0 | 12 | 0 | 8 | 51 |

Son ejecuciones independientes. El total de pruebas únicas es 20. El control negativo con URI que nombraba otra base y filtro I01 falló deliberadamente antes de conectar (1, una fallida, 19 filtradas). Typecheck conjunto 0, build Vite 7.3.8 con 677 módulos 0 y git diff --check 0. El primer typecheck parcial detectó posibles ids indefinidos en los datos unitarios, corregidos con referencias explícitas. El primer build dio 1 por acceso restringido de esbuild. Se repitió fuera del aislamiento de archivos. La primera consulta de auditoría no tuvo red. Con acceso al registro, bun audit terminó en 1 por los dos avisos descritos abajo.

**Cobertura de Bun** sobre los archivos cargados de backend/src y backend/tests, incluidas las propias pruebas, 94,27 % de funciones y 95,10 % de líneas. Líneas de services/compare, lists, history, dashboard y csv al 100 %, utils/csv al 98,78 %, middleware/auth al 96,15 % y db/transaction al 73,77 %. Quedan ramas de reintentos, errores de infraestructura y arranque fuera de la comprobación. No mide Frontend ni módulos sin cargar.

**Aislamiento.** Hono se ejecuta en proceso con app.request, reloj del 5 de mayo de 2025 y credenciales aleatorias. Cada escenario exige la URI local exacta del README, primario rs0 y nombre generado ausente. Se crean marca de propiedad, índices de producción y datos propios. El bloque finally verifica nombre, prefijo, marca y primario antes de eliminar únicamente esa base y cerrar el cliente. Cero bases cp_test_ antes y después. Una terminación forzada o pérdida del primario puede impedir la limpieza. No hay barrido por prefijo. Las 999 líneas iniciales de I07 se preparan directamente para evitar el límite de solicitudes. El producto 1000, el 1001 y los cambios de cantidad pasan por HTTP en Hono.

## Inventario permanente

[Unitarias](../backend/tests/unit.test.ts) sin conexión y [pruebas de integración](../backend/tests/integration.test.ts) con el driver oficial. Los números de la columna BR corresponden a [business-rules.md](business-rules.md).

| ID | BR | Comprobación |
|---|---|---|
| U01 | 14, 28 | Último importe del periodo completo en ambos órdenes con buildSummary y validación del conjunto académico. I08 prueba la consulta de vigencia real. |
| U02 | 16 | Extremos y mínimos compartidos |
| U03 | 15, 17 | Ahorro, cero, uno y ningún precio |
| U04 | 25 | Variaciones y redondeo de mitades con ambos signos |
| U05 | 26 | Sin observaciones y punto único |
| U06 | 21 | Cantidades y totales exactos |
| U07 | 21 | Faltantes sin total |
| U08 | 22, 23 | Clasificación estable y empates |
| U09 | 20, 22, 23 | Lista vacía y cobertura insuficiente |
| U10 | 11, 12 | Centavos, bisiesto y límites |
| U11 | 29–31 | CSV, comillas, ambigüedad, encabezado, fechas y tope de filas |
| U12 | 03–05 | Firma, reloj y middleware de roles |
| I01 | 01–03 | Registro, login, perfil, hash y límite de solicitudes |
| I02 | 03–05, 29 | Roles vigentes, CORS y denegación administrativa |
| I03 | 03, 05, 09, 18 | Aislamiento por propietario y protección de producto |
| I04 | 06, 07, 10 | Categorías, productos, filtros, revisión obsoleta y cascada |
| I05 | 08, 10 | Tienda, sucursales, conflicto y eliminación |
| I06 | 11–14, 29–33 | Precio manual, vigencia, CSV mixto, motivos y última válida |
| I07 | 18–23 | CRUD, incrementos concurrentes, comparación, 1000 líneas y 10000 unidades |
| I08 | 14–17, 24–28 | Comparador, historial, filtros, barras y series |

## Matriz de aceptación

Cada fila remite al [escenario original](acceptance-criteria.md). A significa aprobado técnicamente por la evidencia indicada, sin sustituir la decisión de Diego. U e I corresponden a esta ejecución. B remite al apartado Backend de la HU correspondiente en la [bitácora](ai-log.md), S a la validación del seed #45 y F a los recorridos de Edge de HU-01–10 y HU-11–18 allí registrados, complementados por inspección de componentes. B, S y F son antecedentes temporales. No se repitió Edge en esta sesión. Las cifras monetarias enteras son centavos.

| Criterio | Estado | Evidencia |
|---|---|---|
| AC-HU-01-01 | A | I01 + F · Correo normalizado, ocho caracteres, consumer, Argon2id, perfil público y formulario sin rol |
| AC-HU-01-02 | A | I01 · Duplicado 409, correo inválido y siete caracteres 400, recuento sin altas |
| AC-HU-01-03 | A | I01 · Rol admin rechazado con correo libre |
| AC-HU-02-01 | A | I01 + S + F · Ambos roles, normalización, perfil sin hash |
| AC-HU-02-02 | A | I01 + F · Dos credenciales inválidas con idéntico 401 |
| AC-HU-03-01 | A | I01 + I04 + S · Hash, perfil de admin y mantenimiento |
| AC-HU-03-02 | A | I02 + B · Escrituras 403 y colecciones conservadas |
| AC-HU-03-03 | A | I02 + U12 · Lista y baja 401, firma y vencimiento |
| AC-HU-04-01 | A | I04 · Misma categoría renombrada y consultada |
| AC-HU-04-02 | A | I04 · CATEGORY_IN_USE y producto conservado |
| AC-HU-04-03 | A | I04 · Baja libre seguida de 404 |
| AC-HU-05-01 | A | I04 · Segunda presentación editada y borrada sin confirmación |
| AC-HU-05-02 | A | I04 · En alta y edición, categoría inexistente, blanco, ambiguo y duplicado |
| AC-HU-05-03 | A | I03 · PRODUCT_IN_LIST y cotejo de producto, lista y precio |
| AC-HU-05-04 | A | I04 + B + F · Impacto, conservación, revisión obsoleta y baja del historial |
| AC-HU-06-01 | A | I04 + F · BLANCO intersectado con categoría de arroz |
| AC-HU-06-02 | A | I04 + F · Sin coincidencias, aviso y restauración |
| AC-HU-07-01 | A | I05 + B · Cambios de tienda y sucursal con id estable |
| AC-HU-07-02 | A | I05 · Alta y edición inválidas, padre inexistente y asociación intacta |
| AC-HU-07-03 | A | I05 + B + F · Dependencias, cancelación y cascada solo con revisión vigente |
| AC-HU-07-04 | A | I05 · Retiro de una sucursal conservando la otra y el precio |
| AC-HU-08-01 | A | I05 + B + F · Dos grupos separados, sucursales sin importes |
| AC-HU-08-02 | A | B + F · Array vacío y aviso sin sucursales |
| AC-HU-09-01 | A | I06 · 215 centavos el día comercial simulado |
| AC-HU-09-02 | A | I06 + U10 · Cero, negativo, fracción, futuro, día imposible y sucursal rechazados |
| AC-HU-09-03 | A | I06 · Sustitución 215 a 230, mismo id y fecha anterior intacta |
| AC-HU-09-04 | A | I06 · Borrar el vigente restaura 100 |
| AC-HU-10-01 | A | I06 · Cuatro filas, dos aceptadas, errores de producto y precio en 3 y 4 |
| AC-HU-10-02 | A | I06 · 2.00, 2.50 y −1 dejan 250 centavos y rechazo en 4 |
| AC-HU-10-03 | A | I06 · Falta fecha, luego cinco motivos exactos sin altas |
| AC-HU-10-04 | A | I02 + B · CSV denegado antes de leer filas |
| AC-HU-11-01 | A | I08 · Carga 5, 3, 1 de mayo, rango devuelve 1 y 3 |
| AC-HU-11-02 | A | I08 + F · Rango invertido, INVALID_RANGE |
| AC-HU-11-03 | A | B + F · Serie vacía y aviso de periodo sin registros |
| AC-HU-12-01 | A | I08 + F · Vigentes A 300, B 200 y C ausente |
| AC-HU-12-02 | A | U02 + B + F · A y B mínimos con 200 frente a 300 |
| AC-HU-12-03 | A | I08 + F · Cacao sin precios, extremos nulos |
| AC-HU-13-01 | A | U03 + B + F · 210 y 275 dan 65 centavos |
| AC-HU-13-02 | A | U03 + B + F · Ahorro numérico cero y presentación USD 0.00 |
| AC-HU-13-03 | A | U03 + B + F · Uno o ninguno sin ahorro, avisos en ProductPrices |
| AC-HU-14-01 | A | I07 · Semana pasa a Mes, mismo id sin líneas |
| AC-HU-14-02 | A | I07 · Nombre blanco rechazado, baja comprobada |
| AC-HU-14-03 | A | I03 · Ocho accesos ajenos devuelven el mismo 404 que una lista inexistente |
| AC-HU-15-01 | A | I07 · Dos más una en una sola línea |
| AC-HU-15-02 | A | I07 · Cero, negativo, fracción y referencia inexistente sin mutación |
| AC-HU-15-03 | A | I07 + F · Sustituir por cuatro y retirar |
| AC-HU-16-01 | A | U06 + U07 + I07 + F · 30 y 31, diferencia 1, C sin leche ni total |
| AC-HU-16-02 | A | U08 + B + F · Dos mínimos de 500 frente a 600, luego tres de 500 y ahorro cero |
| AC-HU-16-03 | A | U09 + B + F · Uno o ningún completo, sin ahorro |
| AC-HU-16-04 | A | U09 + I07 + F · Vacía sin clasificación |
| AC-HU-17-01 | A | B + I08 + F · En enero 200 y 300, C ausente frente al vigente 400 en A según B |
| AC-HU-17-02 | A | B + I08 + F · Dos productos separados y filtros acumulados hasta una barra |
| AC-HU-17-03 | A | I08 + F · Categoría incompatible vacía, sin indicadores |
| AC-HU-18-01 | A | I08 + B + F · Siete puntos, +33.33 %, −25.00 %, +25.00 %, sin diciembre |
| AC-HU-18-02 | A | U05 + B + F · Punto único, variación nula y aviso compartido en HistoryChart |
| AC-HU-18-03 | A | I08 + B + F · Periodo vacío sin puntos ni porcentaje |
| AC-HU-18-04 | A | I08 + B + F · Intervalo invertido rechazado, visualización anterior retirada |

## Revisión de seguridad

| Gravedad del aviso | Evidencia y exposición | Acción |
|---|---|---|
| Crítica | [GHSA-qmhq-mh7j-xr7c](https://github.com/advisories/GHSA-qmhq-mh7j-xr7c) en mongodb 6.22.0 de bun.lock. Afecta resolución SRV. schemas/environment.ts exige mongodb:// y la conexión local usa host directo. | Mantener URI directa y evaluar migración a una versión corregida desde 7.8.0. |
| Moderada | [GHSA-c5cf-gf4q-92vj](https://github.com/advisories/GHSA-c5cf-gf4q-92vj) en el mismo paquete. db/mongo.ts no configura callbacks OIDC con ENVIRONMENT. | Mantener esa configuración y evaluar 7.9.0 o superior para corregir ambos avisos. Ver [revisión posterior](code-review.md). |

Los avisos permanecen abiertos. Ninguna de las dos rutas afectadas está habilitada en la demostración revisada. El salto de versión principal requiere validar compatibilidad por separado. Sin otros hallazgos confirmados de gravedad alta, media o baja en el código revisado.

- **Identidad y permisos.** HS256, claims estrictos, duración 3600 s y ventana de validez comprobada en U12. Argon2id, respuesta pública, fallo genérico de login y rol recargado desde MongoDB en I01–I02. I03 comprueba que listado, comparación y escrituras ajenas no revelan la lista. Los filtros de db/lists incluyen propietario.
- **Entradas y recursos.** Esquemas estrictos, ObjectId validado y consultas construidas por el servidor. I01 rechaza correo de tipo objeto. JSON limitado a 2 MiB, multipart a 1100 KiB y archivo a 1 MiB. U11 e I06 comprueban exceso de filas, archivo y frecuencia. Límites por IP en memoria, adecuados solo para el entorno académico previsto.
- **Integridad.** Revisión de snapshot, majority, renovación de padres y reintentos en db/transaction y servicios. I04 e I05 impiden confirmar una cascada obsoleta. I07 acumula dos altas concurrentes y rechaza el producto 1001 y la unidad 10001 conservando cantidades. El rollback inducido de HU-07 consta en B. No se indujo pérdida del primario.
- **Navegador.** CORS exacto en I02. Fetch restringe rutas, omite cookies y rechaza redirecciones. AuthContext guarda la sesión en memoria, aborta solicitudes y compara identidad de sesión al recibir un 401 tardío. F de HU-03 verificó ese caso. Un JWT copiado sigue vigente hasta expirar.
- **Secretos.** Revisión de archivos rastreados y patrones de tokens, claves privadas, URI con credenciales y cadenas hexadecimales. Se identificó un digest de respaldo documentado. Sin secretos detectados en el árbol actual. No se escaneó todo el historial Git.

### Borrador de Issue para Diego

**Título** — Evaluar y corregir los avisos SRV y OIDC del driver MongoDB.

**Descripción** — En la raíz, bun audit devuelve 1 con los dos avisos anteriores. Revisar backend/package.json y bun.lock. La configuración directa actual limita la exposición. Probar en rama independiente una versión corregida compatible, ejecutar las 20 pruebas con rs0, verificar transacciones, arranque y typecheck, y repetir la auditoría. Aceptar cuando desaparezcan ambos avisos sin regresiones. No se creó ningún Issue.

## Metas y prueba de uso

Verificados mínimos y empates (U02, U08), ahorro de producto y lista al centavo (U03, I07), evolución y variaciones (I08), importación con reporte (I06) y volumen de la suite. El conteo de solo lectura con MongoDB MCP en compareprice dio 3 supermercados, 30 productos, 5 categorías y ambos roles sin otros roles. La validación U01 usa datos construidos en memoria.

### Prueba humana del 14 de diciembre de 2026

**Meta alcanzada en 4 segundos, por debajo de 60.** Diego midió el intervalo entre abrir la lista guardada «Prueba» e identificar correctamente el supermercado completo más económico.

| Posición | Supermercado completo | Total |
|---|---|---:|
| 1 | Mercado Oeste | USD 17.30 |
| 2 | Mercado Norte | USD 17.35 |
| 3 | Mercado Sur | USD 17.55 |

Mercado Oeste ganó sin empates. El ahorro potencial fue USD 17.55 − USD 17.30 = **USD 0.25**.

La captura de la [clasificación de Prueba](../presentacion/capturas/ranking-prueba-uso.webp) acredita los totales, el ganador y el ahorro. Los diez productos distintos corresponden al escenario solicitado. Los 4 segundos proceden de la medición humana comunicada por Diego y no representan latencia de la API.
