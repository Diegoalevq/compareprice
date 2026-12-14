# ComparePrice · Arquitectura final

14 de diciembre de 2026 · [Diseño original #23](https://github.com/Diegoalevq/compareprice/pull/24) integrado en 5b664e6. Esta sección describe el estado final local. La propuesta original se conserva más abajo como registro histórico, incluidos sus supuestos y comandos de planificación. Para operar la versión actual prevalece el [README](../README.md).

## Despliegue verificado

```mermaid
flowchart LR
  subgraph compose["Compose local"]
    F["frontend · Nginx :80"]
    A["backend · Bun y Hono :3000"]
    M[("mongodb · alias mongo:27017 · rs0")]
    A -->|driver oficial| M
    M --> V[("mongo_data")]
  end
  B["Vite + Tailwind CSS"] -->|dist| F
  F -->|localhost:5173| R["React 19 · React Router · Recharts"]
  R -->|Fetch a localhost:3000/api| A
  S["Seed explícito en backend"] -->|transacción| M
```

- **Cliente.** Vite compila el valor público VITE_API_URL. Nginx sirve dist y devuelve index.html para rutas SPA. React Router controla la navegación. AuthContext mantiene el JWT en memoria, descarta respuestas de sesiones anteriores y aborta solicitudes al salir. Fetch envía Bearer, JSON o FormData. Recharts representa las series y totales de la API.
- **API.** Bun ejecuta src/index.ts. createApp inyecta base y reloj. Hono aplica CORS, límites, identidad y roles. Los esquemas Zod validan entradas antes de invocar servicios y repositorios del driver mongodb. Los cálculos usan centavos enteros. Las rutas devuelven objetos públicos o errores controlados.
- **Persistencia.** Seis colecciones y sucursales y líneas embebidas. Las transacciones usan primario, snapshot y majority, revisiones de padres y verificación de dependencias. Las escrituras simples por documento son atómicas. rs0 de un nodo habilita estas operaciones sin redundancia.
- **Arranque.** mongodb espera al primario real, backend comprueba índices y /api/health, frontend espera a backend y verifica su raíz. Compose publica en loopback. El navegador resuelve localhost y la API resuelve mongo por la red interna. Credenciales privadas fuera de las imágenes. El seed usa su propio cliente y requiere exclusividad de escrituras durante la inicialización.

## Diferencias frente a la propuesta

| Diseño inicial | Implementación y motivo |
|---|---|
| Vite como servidor de la SPA | Vite sigue en desarrollo. La imagen sirve la compilación estática con Nginx y fallback para rutas directas. |
| Servicio llamado mongo | Se mantiene mongodb con alias mongo para respetar el miembro anunciado y el volumen existente. |
| API detenida durante seed y carga previa a su arranque | Compose permite exec tras health, antes de usuarios o escrituras. Se recomienda pasar ADMIN_* solo al proceso de carga. En local se puede cargar antes de iniciar la API. |
| Dependencias y pruebas propuestas | Zod, TypeScript, React Router y tipos instalados. [20 pruebas permanentes](test-report.md), con 12 unitarias y 8 integraciones. Las verificaciones manuales anteriores permanecen en la bitácora. |

La validación Docker utilizó una copia temporal de los archivos locales, no una descarga de la rama publicada. Véanse [resultados](checklist-entrega.md), [riesgos](code-review.md) y [bitácora](ai-log.md).

---

## Archivo histórico del diseño inicial

Propuesta del [Issue #23](https://github.com/Diegoalevq/compareprice/issues/23) del 13 de diciembre de 2026. En esta sección los estados pendientes y los planes describen ese momento.

Rigen el [objetivo](outcome.md), las [reglas](business-rules.md), el [backlog](backlog.md) y la [aceptación](acceptance-criteria.md). El [modelo](data-model.md) fija la persistencia y el [contrato REST](api.md) fija la frontera de trabajo paralelo. Las metas de 3 supermercados, 30 productos y 5 categorías describen la demostración. El CRUD admite más. Solo hay dos roles. Se excluyen compras, pagos, entregas, scraping, tiempo real, predicción con IA y app móvil.

## Recorrido de una solicitud

Una SPA de React 19 consulta por HTTP a una API REST de Bun y Hono. El monolito modular concentra reglas y acceso a MongoDB 7 mediante el driver oficial. Con siete módulos y un catálogo pequeño, un proceso de API y una base permiten compartir validaciones y resolver una cascada en una transacción local. JSON es el formato de intercambio salvo la carga multipart.

```mermaid
flowchart LR
  U[Usuario] --> R[React 19 en navegador]
  subgraph D["Docker Compose local"]
    F["frontend · Vite 5173"]
    A["backend · Bun y Hono 3000"]
    M[("mongo · MongoDB 7 rs0")]
    A -->|Driver mongodb| M
  end
  F -->|SPA| R
  R -->|HTTP JSON o CSV| A
  subgraph T["Herramientas externas de desarrollo"]
    H[ChatGPT] -.->|Planificación| V[Director en VS Code]
    V -.-> C[Codex]
    C -.-> G[GitHub MCP]
    C -.-> B[MongoDB MCP]
  end
  B -.->|Solo lectura de desarrollo| M
```

El navegador ejecuta React. Las líneas discontinuas corresponden al desarrollo y la auditoría. La aplicación funciona sin IA y sin MCP.

## Organización prevista

Los manifiestos declaran Hono, `mongodb` y `@types/bun` en backend y React 19, React DOM, Vite, sus plugins, Tailwind CSS y Recharts en frontend. Bun ya apunta a `src/index.ts` y Vite procesa TSX. Estas adiciones son rangos propuestos para una fase posterior. No se han instalado durante esta tarea.

| Ubicación | Tipo | Paquete y rango previsto | Justificación |
|---|---|---|---|
| Raíz | devDependencies | `typescript@^5.9.0` | Comprobar ambos workspaces en modo estricto con un solo compilador. |
| Backend | dependencies | `zod@^4.0.0` | Validar entradas y entorno en ejecución, incluido [`z.email()`](https://zod.dev/api#emails) del contrato. |
| Frontend | dependencies | `react-router@^7.0.0` | Enrutamiento declarativo compatible con React 19. |
| Frontend | devDependencies | `@types/react@^19.0.0` y `@types/react-dom@^19.0.0` | Tipar componentes, JSX y montaje de React 19. |

Usar [React Router 7](https://reactrouter.com/7.13.0/upgrading/v6) en [modo declarativo](https://reactrouter.com/start/declarative/installation) con `BrowserRouter`, `Routes` y `Route`. Agrupar rutas por rol bajo una guarda que consulta `AuthContext` y muestra `Outlet` o redirige con `Navigate`. Servir la entrada de la SPA al abrir una ruta directamente. La API comprueba permisos de forma independiente.

### Backend

| Ubicación bajo `backend/` | Responsabilidad |
|---|---|
| `src/index.ts` | Leer y verificar entorno, conectar un MongoClient, preparar índices y arrancar Bun. Cerrar recursos al parar. |
| `src/app.ts` | Construir Hono inyectando base y reloj, montar middleware y rutas. Permitir `app.request` en pruebas sin escuchar en un puerto. |
| `src/routes/` | Adaptar HTTP, validar una vez, invocar servicio y serializar respuestas explícitas. |
| `src/schemas/` | Esquemas Zod estrictos de ruta, consulta, cuerpo, filas CSV y configuración. |
| `src/middleware/` | Límites, CORS, identidad, permiso y traducción uniforme de errores. |
| `src/services/` | `auth`, `catalog`, `stores`, `prices`, `csv`, `history`, `compare`, `lists` y `dashboard`. Aplicar autorización sobre recursos, reglas y límites transaccionales. |
| `src/db/` | Conexión, colecciones tipadas, índices, consultas con sesión y protocolo de referencias. |
| `src/utils/` y `src/types/` | Transformaciones puras de fecha, dinero, normalización y tipos internos compartidos solo cuando se reutilicen. |
| `src/seed.ts` | Ejecutar explícitamente la carga inicial local. |
| `tests/` | Bun Test, casos puros, API y pruebas de integración en base de prueba aislada con replica set. |

`prices` selecciona vigentes o registros de un intervalo. `history` agrupa por par, ordena y calcula variaciones. `compare` calcula extremos, empates, diferencias, costos y clasificación a partir de esos datos. `lists` filtra por propietario antes de delegar. `dashboard` reutiliza estos servicios. `csv` comparte validación y escritura con `prices`. Ninguna ruta vuelve a calcular resultados.

### Frontend

| Ubicación bajo `frontend/src/` | Responsabilidad |
|---|---|
| `main.tsx` y `routes/` | Montar SPA, proveedores y rutas por sesión y rol. En acceso directo sin sesión volver a `/login`. Con rol incorrecto mostrar acceso denegado. |
| `pages/` | Públicas `/register` y `/login`. Admin `/admin/categories`, `/admin/products`, `/admin/stores` (incluye sucursales), `/admin/prices` (incluye CSV). Consumer `/products`, `/stores`, `/compare/:productId`, `/products/:id/history`, `/lists`, `/lists/:id`, `/lists/:id/compare` y `/dashboard`. |
| `components/` | Formularios, filtros, avisos, tablas, confirmación de impacto y gráficos de barras y líneas Recharts con Tailwind CSS. |
| `api/` | Cliente fetch con `VITE_API_URL` incluido `/api`, Bearer para rutas protegidas, JSON o FormData con límite multipart generado por navegador. Interpretar estado y cuerpo, separar error de red de error HTTP, limpiar sesión por 401 protegido. |
| `hooks/` | Consultas y mutaciones, estados de carga, vacío y error. Cancelar consultas obsoletas al cambiar filtros y recargar datos tras mutar. Sin reintentos automáticos de escrituras. |
| `context/` | `AuthContext` comparte usuario y token solo en memoria. Filtros, formularios y selección quedan locales. |
| `utils/` y `types/` | Entrada decimal y presentación USD, fechas sin desfase y tipos del contrato HTTP. Sin ObjectId ni tipos BSON en React. |

Recharts recibe los puntos, últimos precios y porcentajes del servidor por producto. Mostrar un punto aislado, omitir barras ausentes y conservar huecos sin interpolar datos. Limpiar resultados anteriores al recibir un rango inválido. Un fallo de red se muestra con opción de volver a consultar.

## Identidad, permisos y límites

1. El registro asigna `consumer` y rechaza cualquier campo `role`. El seed es la única fuente de `admin`. Correo recortado, en minúsculas y con índice único. La contraseña de alta tiene 8–128 caracteres sin transformaciones. Mantenerla solo durante la captura y envío, limpiar el formulario y excluirla de estado persistente, trazas y respuestas.
2. Usar [Bun.password](https://bun.sh/docs/runtime/hashing) asíncrono con Argon2id, sal aleatoria por contraseña, 65536 KiB, dos iteraciones y paralelismo uno. Conservar solo el hash codificado. Al arrancar cada proceso generar una sola vez un hash ficticio con los mismos parámetros y una entrada aleatoria desechable. Reutilizarlo en memoria cuando falte la cuenta. Ejecutar una verificación con `Bun.password.verify` por intento válido y exigir además que exista el usuario. Responder siempre «Credenciales incorrectas» en ambos fallos de autenticación. Ver [recomendación de OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html).
3. Firmar y verificar con [JWT de Hono](https://hono.dev/docs/helpers/jwt) fijando `HS256` en ambos sentidos. Secreto aleatorio privado de al menos 256 bits de entropía según [RFC 7518, apartado 3.2](https://www.rfc-editor.org/rfc/rfc7518#section-3.2). Generar una vez por entorno 32 bytes independientes con [`crypto.getRandomValues(new Uint8Array(32))`](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues), codificar cada byte con dos cifras hexadecimales minúsculas y guardar el resultado en `JWT_SECRET` mediante configuración privada, sin imprimirlo. Reutilizar al reiniciar. Validar al arranque exactamente 64 caracteres con `^[0-9a-f]{64}$` sin recortar. La forma no demuestra la entropía, que depende del generador. Firmar y verificar usando como clave el texto hexadecimal UTF-8 completo. Aceptar únicamente `JWT_EXPIRES_IN` igual al texto `3600` y convertirlo una vez a segundos para `expiresIn` y el cálculo de `exp`. Claims obligatorios exclusivos `sub` (id), `iat` y `exp` (segundos Unix, `exp = iat + 3600`). Validar firma, algoritmo, tipos, duración e `iat <= ahora < exp`. Sin datos de perfil en JWT.
4. En cada ruta protegida exigir `Authorization: Bearer <token>`, cargar usuario por `sub` y tomar rol vigente de MongoDB. Ausencia, token incorrecto, vencido o cuenta inexistente dan 401. Rol incompatible da 403. Para listas incluir `userId` autenticado en cada consulta y escritura, también al clasificar. Una lista ajena e inexistente dan el mismo 404.
5. Recargar o cerrar pestaña pierde el token. Salir elimina token, perfil, datos privados y consultas pendientes. La memoria reduce persistencia, pero un XSS activo puede acceder a la sesión y un token copiado sirve hasta expirar. Renderizar texto escapado. Sin revocación central, refresh, MFA ni recuperación.
6. CORS compara el origen completo con `CORS_ORIGIN`, devuelve ese origen y `Vary: Origin` solo si coincide. Preflight autorizado 204 para GET, POST, PUT, DELETE y cabeceras Authorization, Content-Type, sin cookies. Rechazar otro Origin con 403. Clientes sin Origin pasan los mismos controles de acceso. Aplicar los límites y 429 de [API](api.md) en memoria por IP directa, antes de calcular o verificar hashes y antes de leer y analizar el CSV. Comprobar tamaño durante la lectura antes de procesar filas. Autorizar al administrador antes de interpretar multipart. Usar la envoltura uniforme de error sin datos de entrada, secretos ni tokens. Solo el login exitoso devuelve JWT.
7. Fallar al arrancar si falta configuración obligatoria. Omitir cuerpos, tokens, cabeceras de autorización, URI privadas y secretos de logs, imágenes, repositorio y respuestas. Entorno académico con red local controlada. Antes de exposición pública se requieren HTTPS, autenticación de base con privilegios mínimos, aislamiento de red, gestión y rotación de secretos, protección XSS, límites distribuidos si hay réplicas, respaldos y revisión de riesgos.

## Exactitud y calendario

- BR-11 y BR-15. Aceptar en el formulario y CSV un texto recortado con patrón `^[0-9]+(?:[.][0-9]{1,2})?$`. Separar por punto, completar la fracción a la derecha hasta dos cifras y concatenar con la parte entera. Interpretar en base diez con BigInt, validar entre 1 y 100000000 centavos y convertir a entero seguro. `2.1` produce `210`. Rechazar exponentes, comas, signos y decimales sobrantes. El JSON intercambia exclusivamente enteros en campos terminados en `Cents`.
- Hasta 1000 líneas distintas de 10000 unidades cada una. El máximo `100000000 × 10000 × 1000 = 10¹⁵` es menor que `Number.MAX_SAFE_INTEGER`. Validar también al sumar unidades. Ahorro = máximo menos mínimo entre opciones válidas. Mostrar `USD`, cociente entero por 100 y residuo de dos cifras. `0` es ahorro real y `null` indica ausencia. Los límites técnicos son propuestas de protección, independientes del catálogo inicial.
- BR-25. Calcular centésimas de porcentaje con `(último − primero) × 10000 / primero` usando división entera de magnitudes y residuo. Si el doble del residuo alcanza el divisor, sumar uno a la magnitud y restituir signo. Evitar cero negativo. Enviar `changePercent` como número de porcentaje (centésimas divididas por 100). Mostrar dos decimales. No redondear importes intermedios.
- BR-12, BR-14 y BR-24. La fecha comercial es texto gregoriano `YYYY-MM-DD` de año 0001–9999. Verificar mes, longitud real y bisiestos, sin normalización automática. Capturar hoy una vez por petición según `America/Panama` con `Intl.DateTimeFormat` y partes numéricas. Rechazar precios futuros. El formato fijo permite comparar cadenas e incluir ambos extremos sin convertir a medianoche UTC. Los instantes de creación sí usan BSON Date y viajan en ISO 8601 UTC con milisegundos y `Z`.

## Integridad ante concurrencia y fallos

El standalone actual carece de transacciones multidocumento. Para desarrollo se propone `rs0` de un nodo con WiredTiger. Conserva un único servicio de datos y permite deshacer cambios dependientes. No ofrece redundancia. Véanse [transacciones y lecturas obsoletas de MongoDB](https://www.mongodb.com/docs/manual/core/transactions-production-consideration/) y [sesiones del driver](https://www.mongodb.com/docs/drivers/node/current/crud/transactions/).

### Escrituras de un documento

Basta una escritura atómica para registrar un consumidor, crear o editar una categoría o tienda (incluidas las sucursales), editar un producto sin cambiar categoría y crear, renombrar o eliminar una lista propia. Derivar claves normalizadas en servidor y renovar `revision` en cada edición del documento de catálogo. En PUT de tienda filtrar además por la revisión recibida. Si sigue existiendo pero cambió devolver 409 `WRITE_CONFLICT`. Los índices únicos resuelven carreras de correo y nombre con 409 `DUPLICATE_EMAIL` o `DUPLICATE_NAME`. No existe baja de usuarios.

Para sustituir una cantidad o retirar una línea usar una actualización atómica de la lista con filtro por id, propietario y producto presente. Usar `$set` posicional de la cantidad absoluta o `$pull` del producto. Sin coincidencia devolver 404. Dos sustituciones dejan el último valor escrito. Una retirada previa impide resucitar la línea con PUT. Al retirar una línea o lista basta quitar la referencia. Un borrado de producto concurrente puede quedar bloqueado hasta repetir la consulta.

### Transacciones con dependencias

Usar `withTransaction`, primario, `readConcern: snapshot` y `writeConcern: majority`. Pasar la misma sesión a cada operación secuencial. «Renovar» exige escribir un ObjectId nuevo en `revision` del padre por id y comprobar que existe, incluso sin otro cambio. Una lectura aislada permitiría que el alta y el borrado confirmaran a la vez. Escribir padres en orden categoría, producto, tienda e id ascendente dentro de cada grupo. Toda baja de catálogo con comprobación de dependencias requiere transacción aunque al final se borre un solo documento.

| Operación | Documentos y condiciones en la misma transacción |
|---|---|
| Crear producto o cambiar categoría | Renovar categoría destino y luego insertar producto o actualizar `categoryId` y `revision` del producto. La categoría anterior solo pierde una referencia y no requiere escritura. Al borrar una categoría, bloquear con 409 si existe un producto asociado. Si está libre, eliminarla. La escritura sobre la categoría destino provoca conflicto con su baja concurrente. |
| Agregar unidades | Leer lista propia, renovar producto, sumar sobre la cantidad actual o anexar una sola línea y validar límites. Guardar por id y propietario. Si otra escritura cambió la lista, reintentar desde la lectura. Dos incrementos se acumulan. Si concurren POST y PUT, el incremento se aplica al valor fijado cuando confirma después de PUT. En orden inverso prevalece la sustitución. |
| Precios manuales y CSV | Para PUT y DELETE resolver primero el precio por id. Renovar producto y tienda antes de insertar, corregir o retirar el precio. POST hace upsert por la terna única y actualiza solo el importe. En CSV resolver nombres en la instantánea, renovar cada padre de filas válidas una vez y ejecutar los upserts en orden. Un rechazo de fila previsto no aborta las válidas. |
| Borrar producto o tienda | Releer padre y dependencias. Bloquear siempre producto en listas con 409 `PRODUCT_IN_LIST`. Seguir la [confirmación de la API](api.md#confirmación-de-borrado-administrativo). Con dependencias sin confirmar o revisión enviada distinta devolver 409 `CONFIRM_REQUIRED` con impacto actual, sin escrituras. Cancelar conserva todo. Sin dependencias en la primera solicitud o con confirmación vigente, eliminar por id y revisión leída, renovar los padres supervivientes de los precios afectados y borrar esos precios en la misma transacción. Las sucursales se eliminan con la tienda. |
| Seed | Insertar el conjunto inicial y la marca de carga juntos según el apartado siguiente. |

La escritura compartida del producto impide que se borre mientras recibe una línea o precio, y la de la tienda protege sus precios. Si gana la baja, al reintentar falta el padre y se devuelve 404 en escritura manual o rechazo de referencia en CSV. Si gana el alta, la baja reevalúa el bloqueo o muestra el nuevo impacto. Al retirar referencias por cambio de categoría puede haber un bloqueo conservador de la categoría anterior. Para lecturas compuestas usar una instantánea por solicitud, sin asumir continuidad entre peticiones.

### Fallos y concurrencia

- Ante error de escritura propagar el fallo y abortar el intento completo, incluidos cambios de revisión y filas ya escritas. No publicar respuestas ni acumular contadores entre intentos. Con `TransientTransactionError` dejar al driver repetir la transacción completa dentro de un plazo de 30 segundos. Revalidar desde cero, incluida la revisión original de confirmación.
- Ante colisión del índice único de precios abortar y repetir una vez en transacción nueva dentro del mismo plazo. El segundo upsert que encuentre la clave actualiza el mismo id (200 frente a 201 de inserción). Prevalece el último importe confirmado. Si persiste la colisión o se agotan reintentos por contención con aborto conocido, responder 409 `WRITE_CONFLICT`.
- Ante `UnknownTransactionCommitResult` reintentar solo el commit del mismo intento. Si sigue incierto al vencer el plazo devolver 500 `INTERNAL_ERROR`, sin afirmar reversión ni repetir la operación. Consultar el estado antes de decidir cualquier nueva escritura, especialmente incrementos. Otros fallos internos dan 500. Solo un aborto confirmado garantiza que no se conservan efectos parciales.

### Plan de pruebas pendiente

La meta sigue en 15–20 pruebas con Bun Test. Esta distribución orientativa agrupa los [57 criterios](acceptance-criteria.md) en 20 pruebas con escenarios relacionados y entradas alternativas.

| Área | Pruebas | Cobertura prevista |
|---|---:|---|
| Usuarios y seguridad | 4 | Registro, credenciales, expiración y permisos por rol y propietario |
| Catálogo e integridad | 3 | Nombres y sucursales, carreras categoría/producto y producto/lista, bloqueo y cascadas con revisión obsoleta o fallo entre borrados |
| Precios e importación CSV | 4 | Fechas e importes, vigencia y upserts concurrentes, rechazos y duplicados, tienda/CSV y reversión ante fallos |
| Comparador e historial | 3 | Extremos y empates, datos insuficientes, intervalos y variaciones |
| Listas y ahorro | 4 | Privacidad y CRUD, cantidades concurrentes, faltantes y lista vacía, empates y ahorro al centavo |
| Dashboard | 2 | Filtros y barras del periodo, series separadas y ausencia de datos |
| **Total orientativo** | **20** | |

En integración usar dos sesiones sincronizadas y verificar ausencia de referencias huérfanas, también al competir producto y precio. Las comprobaciones de infraestructura de DevOps se enumeran aparte. QA manual revisará avisos, confirmación y cancelación, gráficos y tiempo para elegir tienda desde una lista de diez productos según [las metas](outcome.md). Estas garantías están pendientes de validación en ejecución.

## Carga inicial propuesta

Preparar un conjunto fijo de datos académicos simulados, identificado en la interfaz de demostración y su documentación. Usar ids constantes por entidad y sucursal, fechas pasadas fijas (enero–junio de 2025), 5 categorías con 6 productos cada una y 3 tiendas con sucursales informativas. Para la mayoría de pares cargar al menos un registro al mes, con subidas, bajadas y precios estables. Reservar productos con mínimo compartido, tres precios iguales, solo un precio, ninguno y una tienda sin leche. Permitir armar las listas de AC-HU-16-01 y una lista de diez productos con cobertura completa. Mostrar datos reales solo si se verifica su fuente.

Con la API detenida y la base preparada, validar entorno, referencias e índices, generar hash de admin y ejecutar una transacción de inicialización. Insertar en orden categorías, tiendas, productos, precios y administrador. Usar el id constante del administrador como marca de carga completa, creado atómicamente con el resto. Si ya existe como admin y coincide el correo configurado, terminar sin cambios, incluso si después se modificó o eliminó parte del catálogo. Si hay otro admin, colisión de id o correo, o datos preexistentes sin esa marca, detener e informar para conciliación humana. Nunca promover consumidores ni sustituir credenciales o datos. La repetición tras fallo sin commit parte del estado anterior.

## Plan de Docker Compose local

Hoy `docker-compose.yml` solo inicia `mongodb` standalone con `mongo:7`, `127.0.0.1:27017` y `mongo_data:/data/db`. `.env.example` solo define puerto y URI de aplicación. El siguiente plan requiere trabajo posterior de DevOps. Ningún archivo operativo se cambia aquí.

### Orden de trabajo y aceptación técnica

El backend diseñado depende de transacciones. Después de aprobar la arquitectura y antes de iniciar Backend, DevOps preparará `rs0` con MongoDB 7. El replica set deberá estar operativo antes de implementar y probar las operaciones transaccionales. La tarea preparatoria se acepta al acreditar estos siete puntos.

1. MongoDB informa `setName` igual a `rs0`.
2. Existe un primario escribible.
3. Una conexión desde el entorno local de backend con el driver oficial alcanza la base prevista.
4. MongoDB MCP conecta en modo de solo lectura y responde a una consulta.
5. Una transacción de prueba en una base aislada confirma y sus cambios son visibles desde otra sesión.
6. Otra transacción abortada en esa base no conserva cambios.
7. Se conserva el volumen existente o se acredita una migración previamente autorizada y respaldada.

La integración de `frontend`, `backend` y `mongo` queda en la fase final de DevOps. El plan siguiente describe ese estado futuro.

| Servicio final | Escucha interna y publicación al host | Comprobación y dependencia |
|---|---|---|
| `mongo` | `mongod --replSet rs0 --bind_ip_all --port 27017`, publicar `127.0.0.1:27017:27017` solo para host o MCP. Mantener `mongo_data:/data/db`. | `mongosh` local directo, verificar `db.hello().setName` igual a `rs0` e `isWritablePrimary` verdadero. |
| `backend` | Bun en `0.0.0.0:3000`, publicar `127.0.0.1:3000:3000`. | Esperar a `mongo` saludable y seed inicial terminado. GET `/api/health` local mediante fetch de Bun exige 200. |
| `frontend` | Vite en `0.0.0.0:5173`, puerto estricto, publicar `127.0.0.1:5173:5173`. | Esperar a `backend` saludable y comprobar GET `/` local con 200. |

1. Antes de migrar, respaldar el volumen y revisar si ya existe una configuración. Conservar nombre de proyecto y volumen. El arranque dentro de `mongo` inicia mongod, espera ping y, solo ante `NotYetInitialized`, ejecuta una vez `rs.initiate({_id:"rs0",members:[{_id:0,host:"mongo:27017"}]})` mediante mongosh. Mantener mongod supervisado y propagar señales. En reinicios validar configuración, nunca forzar reconfiguración. Esperar elección de primario. El healthcheck solo observa, cada 5 s, timeout 3 s, 20 intentos y gracia inicial de 30 s. Usar `depends_on` con `service_healthy`. Véase [inicialización para desarrollo](https://www.mongodb.com/docs/manual/tutorial/deploy-replica-set-for-testing/).
2. DNS interno `frontend`, `backend` y `mongo`. Backend en la red Compose usa `mongodb://mongo:27017/compareprice?replicaSet=rs0`. Desde Windows, backend local y `MDB_MCP_CONNECTION_STRING` de Codex apuntan a `mongodb://127.0.0.1:27017/compareprice?replicaSet=rs0&directConnection=true` para evitar descubrir el nombre interno fuera de Docker. MCP solo lectura, verificar con `list_databases`. Véanse [opciones de conexión](https://www.mongodb.com/docs/drivers/node/current/connect/connection-options/).
3. Si MongoDB nativo de Windows ocupa 27017, identificar el proceso con `Get-NetTCPConnection -LocalPort 27017`. Preferir publicar `127.0.0.1:27018:27017` y cambiar solo ambas URI del host. Comprobar el nombre del set antes de cargar datos. Evitar detener servicios ajenos.
4. Desde el navegador usar `http://localhost:5173` y `http://localhost:3000/api`. En desarrollo con Bun en Windows iniciar solo el servicio de base y usar `bun run dev` en cada workspace tras su implementación. El backend lee el entorno de raíz. Entregar a Vite únicamente su variable pública al iniciar o construir. En Compose inyectar variables por servicio, sustituyendo la URI del host por la interna.

| Destino | Variables propuestas |
|---|---|
| Backend | `PORT=3000`, `MONGODB_URI` según entorno, `JWT_SECRET` privado obligatorio, `JWT_EXPIRES_IN=3600` en segundos y `CORS_ORIGIN=http://localhost:5173`. |
| Seed de backend | `MONGODB_URI`, `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` obligatorios, privados y validados. Proveer los tres últimos solo al proceso de carga. |
| Frontend | Solo `VITE_API_URL=http://localhost:3000/api`, pública y sin barra final. |
| Codex | `MDB_MCP_CONNECTION_STRING` y `GITHUB_TOKEN` pertenecen al entorno del editor. Excluirlos de los servicios. |

Secuencia futura de primera carga, con la API parada y variables de seed suministradas al proceso temporal. `run --rm` usa la imagen de backend sin añadir un cuarto servicio permanente. Tras la inicialización bastará `docker compose up -d --wait`. Verificar en primera puesta en marcha una transacción de prueba con rollback en base aislada.

```powershell
docker compose build
docker compose up -d --wait mongo
docker compose run --rm -e ADMIN_NAME -e ADMIN_EMAIL -e ADMIN_PASSWORD backend bun src/seed.ts
docker compose up -d --wait
docker compose ps
docker compose logs --tail 100 mongo backend frontend
docker compose down
```

Detener la secuencia si falla un paso. `down` mantiene el volumen nombrado. Evitar `down -v`, purgas, borrado de bases y reinicializaciones sin autorización y respaldo.

## Decisiones para revisión

| Problema | Elección y motivo | Alternativa descartada | Consecuencia |
|---|---|---|---|
| Límites del sistema | Monolito modular, una API y reglas comunes | Microservicios, colas, GraphQL, Kubernetes | Despliegue conjunto |
| Persistencia | Driver oficial para controlar BSON, sesiones e índices | Mongoose | Esquemas explícitos |
| Dinero | Centavos enteros, exactos y fáciles de transportar | Flotantes binarios y Decimal128 | Escala fija y límites de cálculo |
| Sucursales | Embebidas, se leen con la tienda | Colección propia | Reemplazo del array con control de revisión |
| Líneas de compra | Embebidas por lista para actualización atómica | Colección de líneas | Documento acotado |
| Sesión | JWT breve en memoria, una sola API | Sesiones distribuidas, Redis y proveedor externo | Recargar exige autenticarse |
| Catálogo | Subcadena literal sobre nombre normalizado | Índice de texto por términos | Escaneo aceptable para la demostración |
| Cascadas | Replica set local de un nodo y escrituras compartidas | Standalone y compensaciones manuales | Inicialización extra, sin alta disponibilidad |
| Indicadores | Servicios puros sobre consultas filtradas | Pipelines complejos | Memoria proporcional al historial filtrado |
| Estado web | Estado local y Context para sesión | Almacén global adicional | Recargar consultas al cambiar filtros |

Los límites, convenciones de nombres ambiguos y vistas derivadas de dashboard descritas en [API](api.md) quedan sujetos a aprobación del director.
