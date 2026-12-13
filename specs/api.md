# ComparePrice · Contrato REST inicial

[Arquitectura #23](architecture.md) · [Modelo de persistencia](data-model.md) · [Reglas](business-rules.md) · [Criterios](acceptance-criteria.md). Propuesta para implementar Backend y Frontend en paralelo. Se especifican **37 operaciones funcionales y 1 técnica**. Los ejemplos son escenarios independientes con datos simulados.

## Convenciones normativas

- Base del navegador `VITE_API_URL=http://localhost:3000/api`. Las tablas muestran rutas completas desde el origen. HTTPS en un eventual entorno público. JSON UTF-8 con `Content-Type: application/json` salvo importación. Sin envoltorio de éxito. Un tipo en la columna de éxito describe el cuerpo JSON completo. `T[]` es un array directo, vacío `[]` cuando no hay coincidencias. Las bajas de recursos principales responden 200 con `Deleted`. Al retirar una línea se devuelve `List` con 200. Sin paginación en la demostración.
- Nombres `camelCase`. Cada esquema `{campo:Tipo}` enumera todas las claves admisibles. `?` permite omitir la clave, `T o null` exige la clave y acepta nulo. Sin coerción ni valores nulos implícitos. Campos desconocidos, consultas repetidas, cuerpos indebidos o formatos incorrectos dan 400. `—` significa sin entrada. GET y DELETE van sin cuerpo. Todo parámetro `:id`, `:productId` o de consulta terminado en `Id` es `Id`. Usar el id de la entidad nombrada por la ruta, nunca el de una sucursal como tienda.
- `P` público, `A` solo admin, `C` solo consumer, `AC` ambos autenticados. Toda ruta protegida exige `Authorization: Bearer <JWT>` y aplica BR-03, además de las reglas de su fila. El servidor valida token, usuario, rol y propiedad. Una lista ajena siempre da el mismo 404 que una inexistente para otro consumer. Admin carece de acceso a listas. Los errores de permisos se resuelven antes de buscar datos protegidos.
- `Id` es una cadena que cumple `^[0-9a-f]{24}$`. `Day` es una cadena YYYY-MM-DD de fecha real (años 0001–9999). `Instant` es UTC ISO 8601 como `2025-05-05T13:00:00.000Z`. `Range` representa `from?:Day,to?:Day` inclusivos. Ausencia de un extremo abre ese lado, ausencia de ambos abarca todo. `from > to` da 400. Los límites de consulta pueden ser futuros, los precios llegan como máximo a hoy en `America/Panama`.
- `Text(n)` es string recortado de 1 a n puntos de código, sin caracteres de control. `Name = Text(120)`. `Count` es entero seguro no negativo. `PriceCents` es entero 1–100000000 y `Quantity` entero 1–10000. `Money` es entero 0–10¹⁵. Todas las cantidades monetarias JSON están en centavos USD. Formulario y CSV siguen la [conversión exacta](architecture.md#exactitud-y-calendario). Mostrar importes con dos decimales, incluidos ahorros cero. No dibujar ni sumar un `null`. `Percent` es número en unidades de porcentaje redondeado a dos decimales.
- Filtros opcionales omitidos no restringen. Excepción de `q` vacío o de espacios que equivale a omitirlo. Otros parámetros vacíos son inválidos. Combinar por intersección. Un id bien formado de filtro opcional sin coincidencias da conjunto vacío. Un recurso de ruta, referencia de escritura o `listId` requerido inexistente da 404. Orden ascendente por nombre normalizado binario e id para categorías, productos y tiendas, también dentro de informes y empates salvo regla explícita. Arrays embebidos en orden guardado. Sin resultados, informar al usuario y limpiar datos previos.
- Límites propuestos por solicitud de aplicación, 2 MiB para JSON, 1100 KiB para multipart incluido el archivo, 1 MiB para el archivo y 1000 filas de datos. Comprobar bytes recibidos aunque falte Content-Length. Por IP y ventana fija de 60 s, máximo 300 solicitudes en total, de ellas hasta 10 de registro/login combinadas y 5 de importación. Excluir health y preflight. Exceso devuelve 429 con `Retry-After` en segundos. CORS según [Arquitectura](architecture.md).

### Errores

```json
{"error":{"code":"INVALID_INPUT","message":"Entrada inválida"}}
```

`error.code` estable y `error.message` descriptivo en español. Solo `CONFIRM_REQUIRED` añade `error.details`. Las tablas citan códigos adicionales por operación. Son comunes 400 `INVALID_INPUT`, 413 `TOO_LARGE`, 429 `RATE_LIMITED` para operaciones funcionales, 403 `ORIGIN_DENIED` por CORS y 500 `INTERNAL_ERROR` para fallos imprevistos. Además, toda ruta protegida admite 401 `UNAUTHORIZED` y 403 `FORBIDDEN` por sesión y rol. Toda escritura admite 409 `WRITE_CONFLICT` al agotar reintentos de contención. Usar mensajes públicos predefinidos. Nunca incluir credenciales, hashes, tokens, trazas, entradas recibidas ni detalles internos en errores, incluidos los de validación y enrutamiento. Limitar `details` al impacto administrativo autorizado.

Tras el control de origen y el preflight de CORS, resolver la ruta por patrón. Sin patrón coincidente devolver 404 `NOT_FOUND`. Para un patrón existente con método no admitido devolver 405 `METHOD_NOT_ALLOWED` con cabecera `Allow` que enumere los métodos admitidos para ese patrón. Ambos usan la misma envoltura JSON de error. Un id mal formado en una ruta y método válidos se trata como entrada inválida. Estos manejadores comunes no añaden operaciones al inventario.

| HTTP | `code` | Significado |
|---|---|---|
| 400 | `INVALID_INPUT`, `INVALID_RANGE`, `AMBIGUOUS_NAME` | Esquema o formato inválido, intervalo invertido o nombre insuficiente, respectivamente |
| 400 | `INVALID_CSV` | Archivo sin estructura procesable |
| 401 | `INVALID_CREDENTIALS` | «Credenciales incorrectas» |
| 401 | `UNAUTHORIZED` | «Sesión ausente, inválida o expirada» |
| 403 | `FORBIDDEN`, `ORIGIN_DENIED` | Rol incompatible u origen denegado |
| 404 | `NOT_FOUND` | «Recurso no encontrado» |
| 405 | `METHOD_NOT_ALLOWED` | «Método no permitido» |
| 409 | `DUPLICATE_EMAIL`, `DUPLICATE_NAME` | Clave normalizada ya ocupada |
| 409 | `CATEGORY_IN_USE`, `PRODUCT_IN_LIST` | Borrado prohibido, sin exponer detalles privados |
| 409 | `CONFIRM_REQUIRED` | Impacto pendiente de confirmación o modificado |
| 409 | `WRITE_CONFLICT` | Revisión desactualizada o contención persistente. Volver a consultar |
| 413 | `TOO_LARGE` | Exceso de bytes o filas |
| 429 | `RATE_LIMITED` | Límite temporal superado |
| 500 | `INTERNAL_ERROR` | «Error interno». Si se perdió confirmación de una escritura, consultar antes de repetir |
| 503 | `NOT_READY` | Infraestructura aún sin disponibilidad |

### Tipos comunes

| Tipo | Objeto JSON |
|---|---|
| `Deleted` | `{id:Id,deleted:true}`, id del objeto principal eliminado |
| `Named` | `{name:Name}` |
| `Category` | `{id:Id,name:Name}` |
| `ProductInput` | `{name:Text(180),categoryId:Id,brand?:Text(80),unit?:Text(60)}` |
| `Product` | `{id:Id,name:Text(180),categoryId:Id,brand?:Text(80),unit?:Text(60)}` |
| `BranchInput` | `{name:Name,address:Text(240)}` |
| `Branch` | `{id:Id,name:Name,address:Text(240)}` |
| `Store` | `{id:Id,name:Name,revision:Id,branches:Branch[]}` |
| `StoreRef` | `{id:Id,name:Name}` |
| `PriceInput` | `{productId:Id,storeId:Id,priceCents:PriceCents,date:Day}` |
| `Price` | `{id:Id,productId:Id,storeId:Id,priceCents:PriceCents,date:Day}` |

## Autenticación

`Email` usa correo recortado en minúsculas, longitud máxima 254 y validación `z.email()` de Zod 4. `Register = {name?:Name,email:Email,password:string}` con contraseña de 8–128 puntos de código sin recortar. Omitir nombre guarda `null`. Rechazar `role` incluso si se pide consumer. `Login = {email:Email,password:string}` admite 1–128 caracteres para verificar. Mismo error para cuenta desconocida y contraseña incorrecta. El registro no inicia sesión.

`User = {id:Id,name:Name o null,email:Email,role:"admin" o "consumer",createdAt:Instant}`. `Session = {user:User,token:string,expiresIn:3600}`, JWT HS256 con `sub`, `iat` y `exp`, duración en segundos. El backend exige `JWT_EXPIRES_IN=3600` y usa ese mismo entero para `expiresIn` y `exp - iat`. Solo el login exitoso entrega el token. Sin contraseñas ni hashes en respuestas. Cerrar sesión descarta la sesión local.

| Método y ruta | Rol | Consulta | Cuerpo | Éxito | Errores adicionales | HU / Issue | Reglas |
|---|---|---|---|---|---|---|---|
| POST /api/auth/register | P | — | Register | 201 User | DUPLICATE_EMAIL | HU-01 #4 | BR-01, BR-02 |
| POST /api/auth/login | P | — | Login | 200 Session | INVALID_CREDENTIALS | HU-02 #5 | BR-01, BR-02 |
| GET /api/auth/me | AC | — | — | 200 User | — | HU-03 #6 | BR-02, BR-03, BR-04, BR-05 |

## Categorías

Nombres únicos tras trim y minúsculas en cada colección de catálogo, con índice único. PUT conserva id y reemplaza los campos editables. Categoría con productos bloqueada incluso si se intenta confirmar. Los GET de mantenimiento también alimentan los filtros de catálogo.

| Método y ruta | Rol | Consulta | Cuerpo | Éxito | Errores adicionales | HU / Issue | Reglas |
|---|---|---|---|---|---|---|---|
| GET /api/categories | AC | — | — | 200 Category[] | — | HU-04 #7, HU-06 #9 | BR-04, BR-05, BR-06, BR-07 |
| POST /api/categories | A | — | Named | 201 Category | DUPLICATE_NAME | HU-04 #7 | BR-04, BR-06 |
| GET /api/categories/:id | AC | — | — | 200 Category | NOT_FOUND | HU-04 #7, HU-06 #9 | BR-04, BR-05, BR-06 |
| PUT /api/categories/:id | A | — | Named | 200 Category | NOT_FOUND, DUPLICATE_NAME | HU-04 #7 | BR-04, BR-06 |
| DELETE /api/categories/:id | A | Confirm | — | 200 Deleted | NOT_FOUND, CATEGORY_IN_USE | HU-04 #7 | BR-04, BR-06 |

## Productos

`q?:string` recortada, hasta 180 caracteres, subcadena literal sin distinguir mayúsculas. Aplicar junto con `categoryId` y limpiar ambos para recuperar el catálogo. PUT elimina metadatos opcionales omitidos. La categoría debe existir. Aplicar también en esta colección y en supermercados la unicidad por `nameKey` del modelo.

**Identificación de productos (BR-06 y AC-HU-05-02).** Exigir nombre completo no vacío y único por `nameKey`. Si se informan `brand` o `unit`, cada valor normalizado debe aparecer literalmente en el nombre normalizado, delimitado por espacios o extremos. El administrador identifica qué marca y presentación distinguen al producto.

Para detectar una base incompleta como «Arroz Sol» frente a «Arroz Sol 1 kg», comprobar en alta y edición si el nombre propuesto coincide con la parte anterior a la presentación final de una variante registrada. Usar el sufijo literal `" " + unit` normalizado cuando esté registrado. También cubrir el caso de aceptación comprobando si el nombre existente empieza con el nombre propuesto seguido de un espacio y una cifra. Incluir el nombre anterior al editar. Rechazar la base incompleta o metadatos incoherentes con 400 `AMBIGUOUS_NAME`. Priorizar 409 `DUPLICATE_NAME` si el nombre completo pertenece a otro id. La comprobación no intenta deducir marcas ni clasificar unidades. CSV conserva la igualdad exacta tras trim, sensible a mayúsculas.

| Método y ruta | Rol | Consulta | Cuerpo | Éxito | Errores adicionales | HU / Issue | Reglas |
|---|---|---|---|---|---|---|---|
| GET /api/products | AC | q?, categoryId? | — | 200 Product[] | — | HU-05 #8, HU-06 #9 | BR-04, BR-05, BR-06, BR-07 |
| POST /api/products | A | — | ProductInput | 201 Product | NOT_FOUND, DUPLICATE_NAME, AMBIGUOUS_NAME | HU-05 #8 | BR-04, BR-06 |
| GET /api/products/:id | AC | — | — | 200 Product | NOT_FOUND | HU-05 #8, HU-06 #9 | BR-04, BR-05, BR-06 |
| PUT /api/products/:id | A | — | ProductInput | 200 Product | NOT_FOUND, DUPLICATE_NAME, AMBIGUOUS_NAME | HU-05 #8 | BR-04, BR-06 |
| DELETE /api/products/:id | A | Confirm | — | 200 Deleted | NOT_FOUND, PRODUCT_IN_LIST, CONFIRM_REQUIRED | HU-05 #8 | BR-04, BR-09, BR-10 |

## Supermercados

`StoreCreate = {name:Name,branches?:BranchInput[]}`, por defecto `[]`. `StoreUpdate = {name:Name,revision:Id,branches:(Branch o BranchInput)[]}`. Límite de 1000 sucursales. PUT reemplaza el array completo al coincidir la revisión actual. Con id se edita una sucursal de esa tienda, sin id se crea y si se omite una existente se elimina. Id repetido o ajeno da 400. Un cambio concurrente de revisión exige recargar antes de editar. Eliminar solo una sucursal conserva los precios. GET devuelve siempre el grupo de sucursales, incluso vacío.

| Método y ruta | Rol | Consulta | Cuerpo | Éxito | Errores adicionales | HU / Issue | Reglas |
|---|---|---|---|---|---|---|---|
| GET /api/stores | AC | — | — | 200 Store[] | — | HU-07 #10, HU-08 #11 | BR-04, BR-05, BR-08 |
| POST /api/stores | A | — | StoreCreate | 201 Store | DUPLICATE_NAME | HU-07 #10 | BR-04, BR-08 |
| GET /api/stores/:id | AC | — | — | 200 Store | NOT_FOUND | HU-07 #10, HU-08 #11 | BR-04, BR-05, BR-08 |
| PUT /api/stores/:id | A | — | StoreUpdate | 200 Store | NOT_FOUND, DUPLICATE_NAME | HU-07 #10 | BR-04, BR-08 |
| DELETE /api/stores/:id | A | Confirm | — | 200 Deleted | NOT_FOUND, CONFIRM_REQUIRED | HU-07 #10 | BR-04, BR-08, BR-10 |

### Confirmación de borrado administrativo

1. `Confirm` admite consulta ausente o el par exacto `confirm=true&revision=<Id>`. Primer DELETE sin consulta. Verificar bloqueos primero. Categoría usada devuelve 409 `CATEGORY_IN_USE`, producto en una lista 409 `PRODUCT_IN_LIST`, aun con confirmación. La solicitud inicial sin dependencias permite borrado directo. Si se envía confirmación, aplicar siempre el paso 3. Categorías nunca tienen cascada.
2. Si hay dependencias, devolver 409 `CONFIRM_REQUIRED` sin mutar nada. `error.details = {id:Id,revision:Id,prices:Price[],branches:Branch[]}`. Incluir todos los precios, vigentes e históricos, en el orden de GET prices y todas las sucursales afectadas (array vacío para producto). La interfaz muestra recuentos por longitud y detalle. La revisión corresponde al padre consultado, incluso si es interna para productos.

```json
{
  "error": {
    "code":"CONFIRM_REQUIRED",
    "message":"La eliminación afecta precios y sucursales",
    "details":{
      "id":"400000000000000000000001",
      "revision":"a00000000000000000000003",
      "prices":[{"id":"600000000000000000000001","productId":"300000000000000000000001","storeId":"400000000000000000000001","priceCents":210,"date":"2025-05-05"}],
      "branches":[{"id":"500000000000000000000001","name":"Centro","address":"Avenida Central"}]
    }
  }
}
```

3. Cancelar no envía segunda solicitud. Al confirmar, repetir por ejemplo `DELETE /api/stores/400000000000000000000001?confirm=true&revision=a00000000000000000000003`. Releer padre, bloqueos e impacto en la transacción. Si el padre desapareció devolver 404 `NOT_FOUND`. Los bloqueos del paso 1 mantienen prioridad. Si la revisión cambió, devolver 409 `CONFIRM_REQUIRED` con impacto y revisión actuales, incluso con ambos arrays vacíos. Conservar todo y exigir nueva confirmación explícita sin reenvío automático. Reservar `WRITE_CONFLICT` para contención agotada o edición obsoleta, fuera de esta advertencia. Toda mutación de precios, incluida la baja directa, renueva la revisión de ambos padres. Modificar sucursales renueva la de su tienda. Los borrados en cascada también actualizan la revisión de los padres supervivientes de los precios eliminados.
4. Con revisión coincidente y permiso, eliminar precios y padre junto con sus embebidos de forma atómica. Responder 200 `{"id":"400000000000000000000001","deleted":true}`. No aplicar cambios parciales.

## Precios e importación

| Método y ruta | Rol | Consulta | Cuerpo | Éxito | Errores adicionales | HU / Issue | Reglas |
|---|---|---|---|---|---|---|---|
| GET /api/prices | A | productId?, storeId?, Range | — | 200 Price[] | INVALID_RANGE | HU-09 #12 | BR-04, BR-08, BR-11, BR-12, BR-13, BR-14, BR-15 |
| POST /api/prices | A | — | PriceInput | 201 Price nuevo o 200 Price sustituido | NOT_FOUND | HU-09 #12 | BR-04, BR-08, BR-11, BR-12, BR-13 |
| PUT /api/prices/:id | A | — | `{priceCents:PriceCents}` | 200 Price | NOT_FOUND | HU-09 #12 | BR-04, BR-11, BR-13 |
| DELETE /api/prices/:id | A | — | — | 200 Deleted | NOT_FOUND | HU-09 #12 | BR-04, BR-14, BR-15 |
| POST /api/prices/import | A | — | multipart con file | 200 ImportReport | INVALID_CSV | HU-10 #13 | BR-04, BR-06, BR-08, BR-11, BR-12, BR-13, BR-29, BR-30, BR-31, BR-32, BR-33 |

GET devuelve todas las observaciones coincidentes por fecha descendente, luego `productId` y `storeId` ascendentes. POST valida ambas referencias y día hasta hoy en Panamá. Una clave repetida (producto, supermercado, fecha) reemplaza solo el importe conservando id, incluso si no cambia el valor. Otra fecha agrega historia. PUT solo corrige importe. Enviar campos de clave, incluso para mover a una combinación ya registrada, da 400. Para una nueva combinación usar POST con su semántica de sustitución explícita. Ante concurrencia aplicar la política de reintento de Arquitectura. Cuando ambas operaciones tienen éxito queda el último importe confirmado. DELETE retira una observación puntual sin cascada. La siguiente consulta de vigentes toma la fecha máxima restante.

### CSV sincrónico

- Enviar `multipart/form-data` con boundary y un único archivo en `file`. UTF-8 estricto, BOM inicial opcional, separador coma, finales LF o CRLF. La fila 1 debe ser exactamente `producto,supermercado,precio,fecha` en ese orden. Validar cabecera, tamaños y recuento antes de escribir. Archivo ausente, ilegible, vacío, sin filas o con cabecera incorrecta da 400 `INVALID_CSV`. Exceso de filas o bytes da 413.
- Una fila física por registro, incluso si está en blanco. Un terminador final no agrega fila. Interpretar comillas dobles que rodean un campo completo, coma interna literal y `""` como comilla escapada dentro de ellas. Una comilla mal cerrada o salto dentro del campo invalida la línea, sin consumir la siguiente. Recortar exteriores tras decodificar. Cuatro campos obligatorios no vacíos.
- En orden de archivo, resolver primero producto y luego tienda por igualdad exacta recortada y sensible a mayúsculas, incluso si el índice de unicidad aplica otra normalización. Cero o varias coincidencias rechazan esa fila, sin altas automáticas. Comprobar ambigüedad defensivamente en datos heredados o de prueba. Validar precio decimal en USD como en Arquitectura y finalmente fecha de precio. Única excepción de entrada decimal externa al JSON.
- `ImportReport = {processed:Count,accepted:Count,rejected:Count,errors:RowError[]}` con `processed = accepted + rejected` y `errors.length = rejected`. `RowError = {row:Count,reason:string}`. Una razón por rechazo, en orden de fila desde 2. En orden de comprobación usar `INVALID_ROW` (estructura o campo vacío), `UNKNOWN_PRODUCT`, `AMBIGUOUS_PRODUCT`, `UNKNOWN_STORE`, `AMBIGUOUS_STORE`, `INVALID_PRICE`, `INVALID_DATE` o `FUTURE_DATE`. La interfaz traduce estos motivos.
- Cada fila válida cuenta, incluso si actualiza otra del archivo. Prevalece la última válida. Por ejemplo `2.00`, `2.50` y `-1` para una clave dejan 250 centavos y dos aceptaciones. Rechazos de negocio no abortan las otras filas. Aplicar todas las válidas en una transacción. Devolver 200 al procesar el archivo, incluso si todas sus filas son rechazadas. Fallo de infraestructura da 500 sin informe ficticio de éxito. Si el resultado del commit es incierto consultar precios antes de reintentar.

Ejemplo de cuerpo multipart para POST con `Content-Type: multipart/form-data; boundary=compareprice` y Bearer de admin. Se ilustran líneas CRLF. El archivo adapta AC-HU-10-01 con datos simulados y conserva los números de fila y el reparto de aceptaciones y rechazos. La secuencia de duplicados anterior reproduce los importes de AC-HU-10-02.

```text
--compareprice
Content-Disposition: form-data; name="file"; filename="precios.csv"
Content-Type: text/csv; charset=utf-8

producto,supermercado,precio,fecha
" Arroz Sol 1 kg "," Mercado Sur ",2.00,2025-05-05
Desconocido,Mercado Sur,3.00,2025-05-05
Arroz Sol 1 kg,Mercado Sur,0,2025-05-05
Leche Luna 1 l,Mercado Sur,1.00,2025-05-05
--compareprice--
```

Respuesta 200 al existir ambos productos conocidos y la tienda.

```json
{"processed":4,"accepted":2,"rejected":2,"errors":[{"row":3,"reason":"UNKNOWN_PRODUCT"},{"row":4,"reason":"INVALID_PRICE"}]}
```

## Comparador de producto

| Método y ruta | Rol | Consulta | Cuerpo | Éxito | Errores adicionales | HU / Issue | Reglas |
|---|---|---|---|---|---|---|---|
| GET /api/compare/:productId | C | — | — | 200 Comparison | NOT_FOUND | HU-12 #15, HU-13 #16 | BR-05, BR-08, BR-11, BR-14, BR-15, BR-16, BR-17 |

- `Offer = {store:StoreRef,priceCents:PriceCents o null,date:Day o null}`. Incluir cada tienda una vez. Sin precio ambos campos van a null. Tomar la fecha más reciente hasta hoy aunque se haya cargado antes.
- `Comparison = {product:Product,offers:Offer[],minCents:PriceCents o null,maxCents:PriceCents o null,winnerStoreIds:Id[],savingsCents:Money o null,status:ComparisonStatus}`.
- `ComparisonStatus` vale `"sufficient"` con al menos dos precios disponibles, `"insufficient"` con uno y `"noData"` con ninguno. Calcular extremos sobre disponibles y listar todos los mínimos en orden de tienda. Con uno hay extremos iguales y un mínimo. Sin precios ambos extremos son null y ganadores `[]`. Solo con dos o más devolver máximo menos mínimo. En otro caso devolver ahorro null y mostrar insuficiencia.

Adaptación de AC-HU-12-02 con los mismos precios y tiendas renombradas. Norte y Sur empatan en 200 centavos. El ahorro es 300 − 200 = 100 centavos.

```json
{
  "product":{"id":"300000000000000000000001","name":"Arroz Sol 1 kg","categoryId":"200000000000000000000001","brand":"Sol","unit":"1 kg"},
  "offers":[
    {"store":{"id":"400000000000000000000002","name":"Mercado Norte"},"priceCents":200,"date":"2025-05-03"},
    {"store":{"id":"400000000000000000000003","name":"Mercado Oeste"},"priceCents":300,"date":"2025-05-02"},
    {"store":{"id":"400000000000000000000001","name":"Mercado Sur"},"priceCents":200,"date":"2025-05-05"}
  ],
  "minCents":200,"maxCents":300,"winnerStoreIds":["400000000000000000000002","400000000000000000000001"],"savingsCents":100,"status":"sufficient"
}
```

Adaptación de AC-HU-13-02 con dos precios de 210 centavos y un faltante. El ahorro es USD 0.00. Si Norte pasa a 275, se reproducen los importes de AC-HU-13-01. Sur queda como único mínimo y el ahorro es 275 − 210 = 65 centavos.

```json
{
  "product":{"id":"300000000000000000000001","name":"Arroz Sol 1 kg","categoryId":"200000000000000000000001","brand":"Sol","unit":"1 kg"},
  "offers":[
    {"store":{"id":"400000000000000000000002","name":"Mercado Norte"},"priceCents":210,"date":"2025-05-03"},
    {"store":{"id":"400000000000000000000003","name":"Mercado Oeste"},"priceCents":null,"date":null},
    {"store":{"id":"400000000000000000000001","name":"Mercado Sur"},"priceCents":210,"date":"2025-05-05"}
  ],
  "minCents":210,"maxCents":210,"winnerStoreIds":["400000000000000000000002","400000000000000000000001"],"savingsCents":0,"status":"sufficient"
}
```

## Historial

| Método y ruta | Rol | Consulta | Cuerpo | Éxito | Errores adicionales | HU / Issue | Reglas |
|---|---|---|---|---|---|---|---|
| GET /api/products/:id/history | C | storeId?, Range | — | 200 History | NOT_FOUND, INVALID_RANGE | HU-11 #14 | BR-05, BR-11, BR-13, BR-14, BR-24, BR-25, BR-26 |

`History = {product:Product,series:Series[]}`. `Series = {store:StoreRef,points:Point[],changePercent:Percent o null,status:ComparisonStatus}`. `Point = {date:Day,priceCents:PriceCents}`. Incluir una serie por tienda seleccionada, incluso vacía. Si ninguna tienda cumple el filtro, `series:[]`. Separar cada par y ordenar puntos por fecha ascendente, sin completar huecos.

Con dos o más puntos del intervalo, `sufficient` y `changePercent = (último − primero) / primero × 100`, redondeado según Arquitectura. Con uno, `insufficient` y porcentaje null. Con cero, `noData`, `points:[]` y porcentaje null. Mostrar aviso de ausencia si no hay puntos en ninguna serie. Para un filtro de una tienda del 1 al 3 de mayo de 2025, una observación del día 5 queda excluida. El ejemplo adapta las fechas de AC-HU-11-01 con importes ilustrativos de 200 y 250 centavos. La variación es (250 − 200) / 200 × 100 = 25.00 %.

```json
{
  "product":{"id":"300000000000000000000001","name":"Arroz Sol 1 kg","categoryId":"200000000000000000000001","brand":"Sol","unit":"1 kg"},
  "series":[{"store":{"id":"400000000000000000000001","name":"Mercado Sur"},"points":[{"date":"2025-05-01","priceCents":200},{"date":"2025-05-03","priceCents":250}],"changePercent":25,"status":"sufficient"}]
}
```

## Listas personales

`Item = {productId:Id,quantity:Quantity}`. `List = {id:Id,name:Name,items:Item[],createdAt:Instant}`. Propietario derivado exclusivamente de sesión. Las solicitudes con `:id` se restringen a esa lista propia y las de `:productId` a ese producto dentro de ella. Verificar propiedad antes de consultar productos. GET de colección ordena por creación descendente e id ascendente.

| Método y ruta | Rol | Consulta | Cuerpo | Éxito | Errores adicionales | HU / Issue | Reglas |
|---|---|---|---|---|---|---|---|
| GET /api/lists | C | — | — | 200 List[] | — | HU-14 #17 | BR-05, BR-18 |
| POST /api/lists | C | — | Named | 201 List | — | HU-14 #17 | BR-05, BR-18 |
| GET /api/lists/:id | C | — | — | 200 List | NOT_FOUND | HU-14 #17 | BR-05, BR-18, BR-20 |
| PUT /api/lists/:id | C | — | Named | 200 List | NOT_FOUND | HU-14 #17 | BR-05, BR-18 |
| DELETE /api/lists/:id | C | — | — | 200 Deleted | NOT_FOUND | HU-14 #17 | BR-05, BR-18 |
| POST /api/lists/:id/items | C | — | Item | 200 List | NOT_FOUND | HU-15 #18 | BR-05, BR-09, BR-18, BR-19 |
| PUT /api/lists/:id/items/:productId | C | — | `{quantity:Quantity}` | 200 List | NOT_FOUND | HU-15 #18 | BR-05, BR-18, BR-19 |
| DELETE /api/lists/:id/items/:productId | C | — | — | 200 List | NOT_FOUND | HU-15 #18 | BR-05, BR-09, BR-18 |
| GET /api/lists/:id/compare | C | — | — | 200 ListComparison | NOT_FOUND | HU-16 #19 | BR-05, BR-11, BR-14, BR-15, BR-19, BR-20, BR-21, BR-22, BR-23 |

Crear guarda `items:[]`. PUT de lista solo renombra. El recurso de líneas distingue tres operaciones que un reemplazo de lista no expresa de forma segura. POST agrega un producto existente al final o suma unidades sin cambiar su posición (2 + 1 = 3). PUT fija cantidad absoluta (4 deja 4) y DELETE retira la línea. Ambos requieren línea existente. Cada modificación de línea devuelve la lista completa. Exceder 1000 productos distintos o 10000 unidades por producto tras sumar, usar cero, fracciones o negativos da 400 sin cambios. No reintentar POST automáticamente.

### Comparación de lista

| Tipo | Estructura |
|---|---|
| `Complete` | `{store:StoreRef,totalCents:Money}` |
| `Incomplete` | `{store:StoreRef,missingProductIds:Id[]}`, faltantes en orden de lista. Sin campo de total |
| `ListComparison` | `{listId:Id,status:ListStatus,ranking:Complete[],incomplete:Incomplete[],winnerStoreIds:Id[],savingsCents:Money o null}` |

Para lista no vacía incluir cada tienda exactamente una vez entre `ranking` e `incomplete`. Si tiene todos los vigentes, `totalCents = Σ(priceCents × quantity)`. Ordenar completos por total ascendente, luego por tienda. Todos los de costo mínimo ganan. Incompletos por tienda, sin subtotales. `ListStatus` vale `"sufficient"` con al menos dos completos y ahorro = último total menos primero. Con cero o uno, `"insufficient"` y ahorro null. Destacar el único completo si lo hay. Con ninguno, ganadores vacíos. Lista vacía da `"empty"`, sin evaluar supermercados.

Se conservan cantidades e importes de AC-HU-16-01. A, B y C se llaman aquí Norte, Sur y Oeste. Norte suma 2 × 10 + 10 = 30 centavos y Sur 2 × 10 + 11 = 31. El ahorro es 1 centavo. Oeste solo ofrece arroz a 5 centavos.

```json
{
  "listId":"700000000000000000000001","status":"sufficient",
  "ranking":[
    {"store":{"id":"400000000000000000000002","name":"Mercado Norte"},"totalCents":30},
    {"store":{"id":"400000000000000000000001","name":"Mercado Sur"},"totalCents":31}
  ],
  "incomplete":[{"store":{"id":"400000000000000000000003","name":"Mercado Oeste"},"missingProductIds":["300000000000000000000002"]}],
  "winnerStoreIds":["400000000000000000000002"],"savingsCents":1
}
```

AC-HU-16-02 usa estos mismos totales en centavos. Con totales 500, 500 y 600 ganan las dos primeras y el ahorro es 100. Si la tercera baja a 500, ganan las tres y `savingsCents` vale 0. La lista vacía de AC-HU-16-04 devuelve el siguiente cuerpo.

```json
{"listId":"700000000000000000000001","status":"empty","ranking":[],"incomplete":[],"winnerStoreIds":[],"savingsCents":null}
```

## Dashboard

`Filters = {productId?:Id,categoryId?:Id,storeId?:Id,from?:Day,to?:Day}` en la consulta. Aplicar todos los filtros conjuntamente antes de calcular indicadores, barras, series y cambios. El cruce producto/categoría incompatible devuelve ausencia de datos. Un intervalo invertido invalida toda la consulta. La aplicación limpia el gráfico y avisa del error.

| Método y ruta | Rol | Consulta | Cuerpo | Éxito | Errores adicionales | HU / Issue | Reglas |
|---|---|---|---|---|---|---|---|
| GET /api/dashboard/summary | C | Filters | — | 200 Summary | INVALID_RANGE | HU-17 #20, HU-18 #21 | BR-05, BR-11, BR-14, BR-15, BR-24, BR-25, BR-26, BR-27, BR-28 |
| GET /api/dashboard/top-changes | C | Filters | — | 200 Changes | INVALID_RANGE | HU-18 #21 | BR-05, BR-11, BR-14, BR-24, BR-25, BR-26, BR-27, BR-28 |
| GET /api/dashboard/store-ranking | C | listId obligatorio | — | 200 ListComparison | NOT_FOUND | HU-16 #19 | BR-05, BR-11, BR-14, BR-15, BR-19, BR-20, BR-21, BR-22, BR-23 |

### Indicadores, barras e históricos

| Tipo | Estructura |
|---|---|
| `Summary` | `{status:"ok" o "noData",totals:Totals o null,products:ProductReport[]}` |
| `Totals` | `{productCount:Count,storeCount:Count,recordCount:Count}` |
| `ProductReport` | `{product:Product,bars:Offer[],minCents:PriceCents o null,maxCents:PriceCents o null,series:Series[]}` |

1. Seleccionar productos y tiendas por los filtros. Para cada par construir `Series` de historial dentro de las fechas inclusivas. Conservar solo observaciones almacenadas. Nunca arrastrar un precio de otro periodo. Un precio vigente de febrero puede diferir del último de enero.
2. Con al menos un registro, `status:"ok"`. Contar en `totals` productos distintos con datos, tiendas distintas con datos y número de registros filtrados, respectivamente. Ningún total monetario global. Devolver un informe por producto seleccionado, incluso si ese producto carece de puntos. Usar las mismas tiendas seleccionadas en `bars` y `series`.
3. Cada barra usa el último punto de su serie. Sin puntos para esa tienda, importe y fecha null. Extremos solo sobre barras disponibles de ese producto. Una barra fija ambos extremos. Ninguna barra válida deja ambos null. En Recharts usar `store.name` y `priceCents` en barras y `date` ascendente y `priceCents` en líneas, con claves de producto y tienda por id. Formatear ejes y ayudas en USD. Dibujar puntos observados por serie, sin rellenar fechas. Mostrar `changePercent` por par según Historial.
4. Si no hay registros en toda la selección devolver `{"status":"noData","totals":null,"products":[]}`. No mostrar importes, conteos, barras, puntos ni porcentajes. La sección de cambios queda vacía.

Adaptación de AC-HU-17-01 con los mismos importes y meses para arroz. Sur, Norte y Oeste representan A, B y C. En enero Sur pasa de 100 a 200 centavos (+100.00 %). Las barras de Sur y Norte fijan los extremos de 200 y 300 centavos. Solo cuentan tres registros en dos tiendas. Un precio de 400 de febrero en Sur y uno de 500 únicamente en febrero en Oeste no entran en enero.

```json
{
  "status":"ok","totals":{"productCount":1,"storeCount":2,"recordCount":3},
  "products":[{
    "product":{"id":"300000000000000000000001","name":"Arroz Sol 1 kg","categoryId":"200000000000000000000001","brand":"Sol","unit":"1 kg"},
    "bars":[
      {"store":{"id":"400000000000000000000002","name":"Mercado Norte"},"priceCents":300,"date":"2025-01-03"},
      {"store":{"id":"400000000000000000000003","name":"Mercado Oeste"},"priceCents":null,"date":null},
      {"store":{"id":"400000000000000000000001","name":"Mercado Sur"},"priceCents":200,"date":"2025-01-31"}
    ],
    "minCents":200,"maxCents":300,
    "series":[
      {"store":{"id":"400000000000000000000002","name":"Mercado Norte"},"points":[{"date":"2025-01-03","priceCents":300}],"changePercent":null,"status":"insufficient"},
      {"store":{"id":"400000000000000000000003","name":"Mercado Oeste"},"points":[],"changePercent":null,"status":"noData"},
      {"store":{"id":"400000000000000000000001","name":"Mercado Sur"},"points":[{"date":"2025-01-01","priceCents":100},{"date":"2025-01-31","priceCents":200}],"changePercent":100,"status":"sufficient"}
    ]
  }]
}
```

### Vistas derivadas y diferencia de alcance

Las HU-17 y HU-18 exigen indicadores y gráficos por producto. El encargo añade rutas para destacados y ranking. Se propone limitar ambos a proyecciones de funciones aprobadas, sin historias, predicciones ni métricas comerciales nuevas.

- `Changes = {increases:Change[],decreases:Change[]}` y `Change = {product:Product,store:StoreRef,changePercent:Percent}`. Reutilizar las series filtradas de summary. Cada entrada corresponde a un solo par producto/tienda. Ordenar porcentajes redondeados positivos de mayor a menor y negativos de menor a mayor. Desempatar por producto y luego tienda en el orden general. Tomar los primeros cinco de cada signo. Omitir porcentajes null y cero, que conservan su significado en summary. Sin cambios elegibles devolver `{"increases":[],"decreases":[]}`. No promediar variaciones entre pares.
- `store-ranking` invoca el mismo servicio y devuelve exactamente el cuerpo de `GET /api/lists/:id/compare` para `listId` propio con precios vigentes, incluida lista vacía. Ausencia del parámetro o filtros adicionales dan 400. Es un acceso a HU-16 desde una lista elegida, separado de los indicadores de periodo de HU-17 y HU-18. Aplicar filtros de dashboard a una compra alteraría su contenido o vigencia y contradiría BR-21. Se excluye un ranking general de tiendas.

## Infraestructura

| Método y ruta | Rol | Consulta | Cuerpo | Éxito | Errores adicionales | HU / Issue | Reglas |
|---|---|---|---|---|---|---|---|
| GET /api/health | P | — | — | 200 `{"status":"ok"}` | 503 NOT_READY | Técnica #23 | — |

Comprobar preparación de índices, conexión y primario escribible de `rs0`. Sin datos de topología, versiones o credenciales en la respuesta. El preflight OPTIONS de CORS lo resuelve el middleware y queda fuera del inventario.

## Matriz de trazabilidad

Se cuentan combinaciones únicas de método y ruta. Hay 3 de autenticación, 5 de categorías, 5 de productos, 5 de supermercados, 5 de precios con CSV, 1 de historial, 1 de comparación de producto, 9 de listas y 3 de dashboard. Health es la única operación técnica. La matriz omite el prefijo común `/api`. CRUD comprende GET de colección y detalle, POST de colección, PUT y DELETE de detalle. Toda operación protegida usa también `auth` y `users`. Los sufijos de criterios corresponden a `AC-HU-NN-XX` en [aceptación](acceptance-criteria.md).

| HU | Issue | Endpoints | Servicios | Colecciones | Criterios |
|---|---|---|---|---|---|
| HU-01 | #4 | POST /auth/register | auth | users | 01–03 |
| HU-02 | #5 | POST /auth/login | auth | users | 01–02 |
| HU-03 | #6 | GET /auth/me y todas las protegidas | auth y middleware | users, shoppingLists | 01–03 |
| HU-04 | #7 | CRUD /categories | catalog | categories, products | 01–03 |
| HU-05 | #8 | CRUD /products | catalog, prices | products, categories, shoppingLists, prices, stores | 01–04 |
| HU-06 | #9 | GET /products, /products/:id, /categories, /categories/:id | catalog | products, categories | 01–02 |
| HU-07 | #10 | CRUD /stores | stores, prices | stores, prices, products | 01–04 |
| HU-08 | #11 | GET /stores, /stores/:id | stores | stores | 01–02 |
| HU-09 | #12 | GET y POST /prices, PUT y DELETE /prices/:id | prices | prices, products, stores | 01–04 |
| HU-10 | #13 | POST /prices/import | csv, prices | prices, products, stores | 01–04 |
| HU-11 | #14 | GET /products/:id/history | history, prices | products, prices, stores | 01–03 |
| HU-12 | #15 | GET /compare/:productId | compare, prices | products, prices, stores | 01–03 |
| HU-13 | #16 | GET /compare/:productId | compare, prices | products, prices, stores | 01–03 |
| HU-14 | #17 | CRUD /lists | lists | shoppingLists | 01–03 |
| HU-15 | #18 | POST /lists/:id/items, PUT y DELETE /lists/:id/items/:productId | lists | shoppingLists, products | 01–03 |
| HU-16 | #19 | GET /lists/:id/compare, /dashboard/store-ranking | lists, compare, prices | shoppingLists, products, stores, prices | 01–04 |
| HU-17 | #20 | GET /dashboard/summary | dashboard, history, prices, compare | categories, products, stores, prices | 01–03 |
| HU-18 | #21 | GET /dashboard/summary, /dashboard/top-changes | dashboard, history, prices | categories, products, stores, prices | 01–04 |
