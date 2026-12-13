# ComparePrice · Modelo de datos inicial

Propuesta del [Issue #23](https://github.com/Diegoalevq/compareprice/issues/23) para MongoDB 7 y el driver `mongodb`. Seis colecciones en `compareprice`. Consultar [integridad y transacciones](architecture.md), [contratos HTTP](api.md) y [reglas aprobadas](business-rules.md). Los ejemplos usan Extended JSON y datos simulados. El hash es un marcador deliberadamente inutilizable.

## Relaciones

```mermaid
erDiagram
    users ||--o{ shoppingLists : posee
    categories ||--o{ products : agrupa
    products ||--o{ prices : registra
    stores ||--o{ prices : ofrece
    stores ||--o{ Branch : contiene
    shoppingLists ||--o{ Item : contiene
    products ||--o{ Item : identifica
    users {
        ObjectId _id PK
        string email UK
        string role
    }
    categories {
        ObjectId _id PK
        string nameKey UK
    }
    products {
        ObjectId _id PK
        string nameKey UK
        ObjectId categoryId FK
    }
    stores {
        ObjectId _id PK
        string nameKey UK
        array branches
    }
    Branch {
        ObjectId _id
        string name
        string address
    }
    prices {
        ObjectId _id PK
        ObjectId productId FK
        ObjectId storeId FK
        int priceCents
        string date
    }
    shoppingLists {
        ObjectId _id PK
        ObjectId userId FK
        array items
    }
    Item {
        ObjectId productId FK
        int quantity
    }
```

`Branch` e `Item` representan subdocumentos embebidos en `branches[]` e `items[]`. Solo los seis nombres en minúscula inicial corresponden a colecciones. Cada extremo con doble barra exige un padre, el otro admite cero a muchos. Las FK son referencias lógicas. MongoDB no comprueba su existencia. Los índices aceleran los controles del backend y arbitran unicidad. Todo escritor debe seguir el protocolo de transacciones de Arquitectura.

## Convenciones

- Las tablas describen el documento persistido. «Generado» significa valor asignado por backend. «—» indica sin valor automático o sin referencia. `ObjectId` se maneja como tal en backend y como cadena hexadecimal de 24 caracteres en HTTP, donde `_id` pasa a `id`. No exponer `nameKey`, `passwordHash`, `userId` de listas ni revisiones internas salvo `stores.revision`.
- Longitudes en puntos de código Unicode. Recortar espacios exteriores con `trim()` en texto descriptivo, rechazar vacío y controles. Para `nameKey` derivar `name.trim().toLowerCase()` al crear y editar, sin quitar tildes ni compactar espacios internos. Comparación binaria simple. Para CSV usar `name` exacto recortado, conservando mayúsculas.
- `revision` es una marca técnica para conflictos de escritura. Asignar un ObjectId nuevo al crear, editar o tocar un padre según Arquitectura. Nunca aceptar que el cliente elija su nuevo valor. El servidor genera ids de entidades y subdocumentos, salvo los ids fijos del seed.
- BSON `int` significa Int32. Validar antes de serializar. Solo se guardan precios unitarios, fechas comerciales y cantidades. Vigencias, costos, clasificaciones, ahorros y porcentajes se derivan en cada consulta.

## users

| Campo | BSON | Aplicación | Obligatorio | Restricción | Predeterminado | Referencia | Reglas |
|---|---|---|---|---|---|---|---|
| `_id` | ObjectId | ObjectId | Sí | Inmutable | Generado | — | BR-03 |
| `name` | string o null | string o null | Sí | 1–120 si se informa, obligatorio para seed | null | — | BR-01, BR-02 |
| `email` | string | string | Sí | Correo válido, hasta 254, trim y minúsculas, único | — | — | BR-01, BR-02 |
| `passwordHash` | string | string | Sí | Argon2id codificado con sal y parámetros | Derivado | — | BR-02 |
| `role` | string | Role | Sí | `consumer` o `admin` exclusivo de seed | consumer | — | BR-01–05 |
| `createdAt` | date | Date | Sí | Instante UTC inmutable | Ahora | — | BR-01 |

```json
{"_id":{"$oid":"100000000000000000000001"},"name":"Ana","email":"ana@example.com","passwordHash":"<hash Argon2id simulado>","role":"consumer","createdAt":{"$date":"2025-05-01T12:00:00.000Z"}}
```

## categories

| Campo | BSON | Aplicación | Obligatorio | Restricción | Predeterminado | Referencia | Reglas |
|---|---|---|---|---|---|---|---|
| `_id` | ObjectId | ObjectId | Sí | Inmutable | Generado | — | BR-06 |
| `name` | string | string | Sí | 1–120 | — | — | BR-04, BR-06 |
| `nameKey` | string | string | Sí | Único en categorías | Derivado | — | BR-06 |
| `revision` | ObjectId | ObjectId | Sí | Cambia al asignar productos | Generado | — | BR-06 |

```json
{"_id":{"$oid":"200000000000000000000001"},"name":"Granos","nameKey":"granos","revision":{"$oid":"a00000000000000000000001"}}
```

Se propone unicidad normalizada de categorías para que los filtros identifiquen opciones distintas. Eliminar solo si ningún producto referencia la categoría.

## products

| Campo | BSON | Aplicación | Obligatorio | Restricción | Predeterminado | Referencia | Reglas |
|---|---|---|---|---|---|---|---|
| `_id` | ObjectId | ObjectId | Sí | Inmutable | Generado | — | BR-06, BR-09 |
| `name` | string | string | Sí | 1–180, nombre completo inequívoco | — | — | BR-06, BR-30 |
| `nameKey` | string | string | Sí | Único global, búsqueda literal | Derivado | — | BR-06, BR-07 |
| `brand` | string | string | No | 1–80, marca si aplica | Ausente | — | BR-06 |
| `unit` | string | string | No | 1–60, presentación, por ejemplo `1 kg` | Ausente | — | BR-06 |
| `categoryId` | ObjectId | ObjectId | Sí | Categoría existente | — | categories._id | BR-06, BR-07 |
| `revision` | ObjectId | ObjectId | Sí | Cambia también por precios y altas en listas | Generado | — | BR-09–11, BR-18 |

```json
{"_id":{"$oid":"300000000000000000000001"},"name":"Arroz Sol 1 kg","nameKey":"arroz sol 1 kg","brand":"Sol","unit":"1 kg","categoryId":{"$oid":"200000000000000000000001"},"revision":{"$oid":"a00000000000000000000002"}}
```

`name` es la identidad legible de la presentación entre tiendas y en CSV. El administrador distingue marca y presentación cuando corresponda. Si se proporcionan `brand` o `unit` deben concordar con el nombre. Aplicar en alta y edición la [comprobación de base incompleta de AC-HU-05-02](api.md#productos), sin inferir atributos comerciales. Buscar con `nameKey.includes(q.trim().toLowerCase())` sobre candidatos filtrados por categoría. Si se traslada a MongoDB, escapar todos los metacaracteres de la entrada antes de buscar por subcadena. Para 30 productos basta el recorrido literal. La búsqueda por términos de un índice de texto no garantiza subcadenas.

## stores

| Campo | BSON | Aplicación | Obligatorio | Restricción | Predeterminado | Referencia | Reglas |
|---|---|---|---|---|---|---|---|
| `_id` | ObjectId | ObjectId | Sí | Inmutable | Generado | — | BR-08 |
| `name` | string | string | Sí | 1–120 | — | — | BR-08, BR-30 |
| `nameKey` | string | string | Sí | Único en supermercados | Derivado | — | BR-08 |
| `revision` | ObjectId | ObjectId | Sí | Cambia también por precios | Generado | — | BR-08, BR-10 |
| `branches` | array de documentos | Branch[] | Sí | 0–1000 informativas | [] | — | BR-08, BR-10 |
| `branches[]._id` | ObjectId | ObjectId | Sí | Único en tienda, estable | Generado | — | BR-08 |
| `branches[].name` | string | string | Sí | 1–120 | — | — | BR-08 |
| `branches[].address` | string | string | Sí | 1–240 | — | — | BR-08 |

```json
{"_id":{"$oid":"400000000000000000000001"},"name":"Mercado Sur","nameKey":"mercado sur","revision":{"$oid":"a00000000000000000000003"},"branches":[{"_id":{"$oid":"500000000000000000000001"},"name":"Centro","address":"Avenida Central"}]}
```

Actualizar por id y revisión de la tienda. Conservar los ids de las sucursales que siguen presentes, asignar id a las nuevas y retirar las omitidas del array de reemplazo. Verificar pertenencia y ausencia de ids repetidos en el servicio. Eliminar una sucursal mantiene precios y tienda intactos.

## prices

| Campo | BSON | Aplicación | Obligatorio | Restricción | Predeterminado | Referencia | Reglas |
|---|---|---|---|---|---|---|---|
| `_id` | ObjectId | ObjectId | Sí | Estable al corregir | Generado | — | BR-13 |
| `productId` | ObjectId | ObjectId | Sí | Producto existente | — | products._id | BR-11, BR-13 |
| `storeId` | ObjectId | ObjectId | Sí | Supermercado existente | — | stores._id | BR-08, BR-11 |
| `priceCents` | int | number | Sí | 1–100000000, USD en centavos | — | — | BR-11, BR-15 |
| `date` | string | string | Sí | Día real YYYY-MM-DD hasta hoy en Panamá | — | — | BR-12–14, BR-24 |

```json
{"_id":{"$oid":"600000000000000000000001"},"productId":{"$oid":"300000000000000000000001"},"storeId":{"$oid":"400000000000000000000001"},"priceCents":210,"date":"2025-05-05"}
```

Upsert por igualdad de `productId`, `storeId` y `date` con `$set` de `priceCents`. Otra fecha inserta sin tocar anteriores. Para vigente filtrar el par y `date <= hoy`, ordenar `{date:-1}` y tomar el primero. Repetir al eliminar el vigente. Para historial filtrar producto y fechas inclusivas, recorrer por fecha ascendente separando tiendas y conservar todos los registros. Para barras tomar el último de cada serie filtrada. Si no hay registro, dejar ausente.

## shoppingLists

| Campo | BSON | Aplicación | Obligatorio | Restricción | Predeterminado | Referencia | Reglas |
|---|---|---|---|---|---|---|---|
| `_id` | ObjectId | ObjectId | Sí | Inmutable | Generado | — | BR-18 |
| `userId` | ObjectId | ObjectId | Sí | Consumer propietario inmutable | Identidad autenticada | users._id | BR-03, BR-05 |
| `name` | string | string | Sí | 1–120, admite nombres repetidos | — | — | BR-18 |
| `items` | array de documentos | Item[] | Sí | 0–1000 líneas, una por producto | [] | — | BR-18–20 |
| `items[].productId` | ObjectId | ObjectId | Sí | Producto existente | — | products._id | BR-09, BR-18 |
| `items[].quantity` | int | number | Sí | 1–10000 incluso tras sumar | — | — | BR-19, BR-21 |
| `createdAt` | date | Date | Sí | Instante UTC inmutable | Ahora | — | BR-18 |

```json
{"_id":{"$oid":"700000000000000000000001"},"userId":{"$oid":"100000000000000000000001"},"name":"Semana","items":[{"productId":{"$oid":"300000000000000000000001"},"quantity":2}],"createdAt":{"$date":"2025-05-05T13:00:00.000Z"}}
```

Filtrar siempre por propietario. Al agregar, buscar por producto y sumar o anexar una línea. Al sustituir cantidad o retirar, exigir línea existente. Releer en cada reintento de la transacción. El servicio valida unicidad dentro del array. Un índice multiclave único sobre el producto impediría que aparezca en listas distintas.

## Índices obligatorios

Crear antes del seed y comprobarlos antes de servir. En las seis colecciones existe `_id_` con `{_id:1}` único. Para los siguientes índices usar colación simple, sin TTL, sin filtros parciales y sin `sparse`. El orden escrito es el orden de las claves.

| Colección | Claves | Opciones | Uso |
|---|---|---|---|
| users | `{email:1}` | `{name:"uq_email",unique:true}` | Registro y acceso |
| categories | `{nameKey:1}` | `{name:"uq_category_name",unique:true}` | Unicidad y orden |
| products | `{nameKey:1}` | `{name:"uq_product_name",unique:true}` | Unicidad y orden |
| products | `{categoryId:1}` | `{name:"by_category",unique:false}` | Filtro y bloqueo de categoría |
| stores | `{nameKey:1}` | `{name:"uq_store_name",unique:true}` | Unicidad y orden |
| prices | `{productId:1,storeId:1,date:-1}` | `{name:"uq_product_store_date",unique:true}` | Upsert, vigente e historial de un par |
| prices | `{productId:1,date:1}` | `{name:"by_product_date",unique:false}` | Intervalo de un producto entre tiendas |
| prices | `{storeId:1}` | `{name:"by_store",unique:false}` | Filtro, impacto y cascada por tienda |
| shoppingLists | `{userId:1,createdAt:-1,_id:1}` | `{name:"by_owner",unique:false}` | Listas propias ordenadas |
| shoppingLists | `{"items.productId":1}` | `{name:"by_item_product",unique:false}` | Localizar cualquier dependencia antes de borrar un producto |

Si datos previos impiden crear un índice, detener la preparación y reportar el conflicto para revisión. No depurar automáticamente.
