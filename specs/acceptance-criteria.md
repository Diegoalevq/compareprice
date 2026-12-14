# Criterios de aceptación

Cada fila describe un escenario de una [historia](backlog.md). Cuando haya entradas alternativas, comprobar cada una por separado. QA podrá agrupar escenarios relacionados en las 15–20 pruebas automatizadas previstas. Los ejemplos en USD usan punto decimal.

## HU-01 · Registro público

| Identificador | Dado | Cuando | Entonces |
|---|---|---|---|
| AC-HU-01-01 | un correo libre con mayúsculas y espacios exteriores y una contraseña de ocho caracteres | se completa el registro público | se crea solo una cuenta consumer sin selector de rol, con correo en minúsculas sin espacios exteriores y únicamente un hash seguro de la contraseña, sin devolver contraseña ni hash |
| AC-HU-01-02 | una cuenta con correo `ana@example.com` | se intenta registrar ` ANA@Example.com `, un correo inválido o un correo libre con contraseña de siete caracteres o menos | se rechaza cada intento sin crear cuentas |
| AC-HU-01-03 | un correo libre | se solicita el rol admin durante el registro | se rechaza la solicitud y no se crea la cuenta |

## HU-02 · Inicio de sesión

| Identificador | Dado | Cuando | Entonces |
|---|---|---|---|
| AC-HU-02-01 | un consumidor registrado o el administrador inicial | introduce su correo con mayúsculas y espacios exteriores y la contraseña correcta | accede con su rol sin recibir contraseña ni hash |
| AC-HU-02-02 | un visitante sin sesión | prueba un correo desconocido y luego un correo registrado con contraseña incorrecta | ambos intentos muestran el mismo error genérico sin revelar si existe la cuenta y no se inicia sesión |

## HU-03 · Autorización por rol

| Identificador | Dado | Cuando | Entonces |
|---|---|---|---|
| AC-HU-03-01 | un administrador creado con los datos iniciales | se revisa su cuenta y consulta el mantenimiento del catálogo | solo se conserva un hash seguro de su contraseña, tiene acceso administrativo y ninguna respuesta incluye contraseñas ni hashes |
| AC-HU-03-02 | un consumidor autenticado | intenta modificar el catálogo, establecimientos o precios, incluso por solicitud directa | se deniega la operación y se conservan los datos |
| AC-HU-03-03 | un visitante sin sesión válida | solicita una lista privada o intenta una operación administrativa | se deniega el acceso sin exponer datos ni realizar cambios |

## HU-04 · Gestión de categorías

| Identificador | Dado | Cuando | Entonces |
|---|---|---|---|
| AC-HU-04-01 | un administrador autenticado | crea una categoría y cambia su nombre | la consulta refleja el nuevo nombre en la misma categoría |
| AC-HU-04-02 | un administrador y una categoría con productos | intenta eliminarla | se informa del bloqueo y se conservan categoría y productos |
| AC-HU-04-03 | un administrador y una categoría sin productos | la elimina | desaparece del catálogo |

## HU-05 · Mantenimiento de productos

| Identificador | Dado | Cuando | Entonces |
|---|---|---|---|
| AC-HU-05-01 | un administrador y una categoría existente | crea un producto, edita su nombre para distinguir marca y presentación y luego lo elimina sin precios ni listas | el catálogo refleja el nombre completo y después el producto desaparece sin confirmación de cascada |
| AC-HU-05-02 | un producto «Arroz Sol 1 kg» y varias presentaciones | el administrador intenta crear o editar otro producto sin categoría válida, con nombre en blanco, ambiguo («Arroz Sol») o duplicado (` ARROZ sol 1 KG `) | cada intento se rechaza sin modificar el catálogo |
| AC-HU-05-03 | un producto incluido en una lista | el administrador confirma su eliminación | se bloquea el borrado y se conservan producto, precios y lista |
| AC-HU-05-04 | un producto con precios y sin listas | el administrador solicita eliminarlo | se advierte del historial afectado, cancelar conserva todo y confirmar elimina producto y precios |

## HU-06 · Consulta del catálogo

| Identificador | Dado | Cuando | Entonces |
|---|---|---|---|
| AC-HU-06-01 | un catálogo con «Arroz blanco» y «Pan blanco» en categorías distintas | el consumidor busca «BLANCO» y filtra por la categoría del arroz | solo aparece «Arroz blanco» |
| AC-HU-06-02 | un catálogo con productos | el consumidor busca un término sin coincidencias y luego limpia los filtros | primero ve un aviso sin resultados y después el catálogo completo |

## HU-07 · Gestión de supermercados y sucursales

| Identificador | Dado | Cuando | Entonces |
|---|---|---|---|
| AC-HU-07-01 | un administrador | crea un supermercado, le agrega una sucursal y edita ambos nombres | la consulta refleja ambos cambios y mantiene la asociación |
| AC-HU-07-02 | un supermercado «Mercado Sur» | el administrador intenta crear o editar otro con nombre en blanco o ` MERCADO sur `, o guardar una sucursal sin supermercado existente | se rechaza cada cambio y se conservan las asociaciones |
| AC-HU-07-03 | un supermercado con sucursales y precios | el administrador solicita eliminarlo | se detallan ambas dependencias, cancelar conserva todo y confirmar elimina el supermercado, sus sucursales y sus precios históricos y vigentes |
| AC-HU-07-04 | un supermercado con dos sucursales y un precio | el administrador elimina una sucursal | permanecen el supermercado, su precio y la otra sucursal |

## HU-08 · Consulta de establecimientos

| Identificador | Dado | Cuando | Entonces |
|---|---|---|---|
| AC-HU-08-01 | dos supermercados con distintas sucursales | el consumidor consulta establecimientos | cada sucursal aparece solo bajo su supermercado y sin precio propio |
| AC-HU-08-02 | un supermercado sin sucursales | el consumidor consulta establecimientos | aparece el supermercado con indicación de que no hay sucursales |

## HU-09 · Mantenimiento manual de precios

| Identificador | Dado | Cuando | Entonces |
|---|---|---|---|
| AC-HU-09-01 | un producto y un supermercado existentes | el administrador registra USD 2.15 para hoy | se guarda un único precio para el supermercado y la fecha |
| AC-HU-09-02 | un administrador | intenta guardar cero, un negativo, 1.234, una fecha futura o inexistente, o una sucursal en lugar del supermercado | cada intento se rechaza sin alterar precios |
| AC-HU-09-03 | un precio de USD 2.15 y otro de una fecha anterior | el administrador registra USD 2.30 para el mismo producto, supermercado y fecha del primero | queda un solo registro de USD 2.30 para esa fecha y se conserva el anterior |
| AC-HU-09-04 | un par con dos fechas | el administrador elimina el registro más reciente | el anterior pasa a ser vigente |

## HU-10 · Importación CSV

| Identificador | Dado | Cuando | Entonces |
|---|---|---|---|
| AC-HU-10-01 | un CSV con encabezado `producto,supermercado,precio,fecha` y referencias registradas «Arroz Sol 1 kg» y «Mercado Sur» | el administrador importa la fila 2 con ` Arroz Sol 1 kg ` y ` Mercado Sur `, la 3 con producto desconocido, la 4 con precio cero y la 5 válida para otro producto | se guardan las filas 2 y 5 y se informan 4 procesadas, 2 aceptadas y 2 rechazadas con los motivos de las filas 3 y 4 |
| AC-HU-10-02 | un precio existente | el administrador importa para la misma clave 2.00, 2.50 y luego −1 | queda un solo precio de USD 2.50 y se reportan 3 procesadas, 2 aceptadas y 1 rechazada en fila 4 por precio inválido |
| AC-HU-10-03 | un administrador y datos de prueba con una referencia ambigua | importa un archivo sin columna fecha y otro con cinco filas con errores respectivos de supermercado desconocido, fecha futura, fecha 31/12/2020, nombre ambiguo y nombre que solo difiere en mayúsculas del registrado | se rechaza el primer archivo antes de procesar y el segundo reporta 5 rechazos con fila y motivo sin crear entidades ni guardar precios |
| AC-HU-10-04 | un consumidor autenticado | intenta importar un CSV válido | se deniega la importación sin procesar filas |

## HU-11 · Historial de precios

| Identificador | Dado | Cuando | Entonces |
|---|---|---|---|
| AC-HU-11-01 | un par con precios del 1, 3 y 5 de mayo de 2025 ingresados en orden inverso | el consumidor consulta del 1 al 3 inclusive | obtiene solo los registros del 1 y del 3 en orden ascendente |
| AC-HU-11-02 | un consumidor | consulta un periodo con inicio posterior al fin | se indica el error de rango y no se presenta una serie |
| AC-HU-11-03 | un par sin precios en el periodo | el consumidor consulta el historial | ve un aviso de ausencia de registros |

## HU-12 · Comparación de precios vigentes

| Identificador | Dado | Cuando | Entonces |
|---|---|---|---|
| AC-HU-12-01 | un producto con USD 3.00 el 5 de mayo de 2025 y USD 1.00 del día 2 cargado después en A, USD 2.00 en B y sin precio en C | el consumidor compara | ve A como máximo con USD 3.00, B como mínimo con USD 2.00 y C sin precio |
| AC-HU-12-02 | un producto a USD 2.00 en A y B y USD 3.00 en C | el consumidor compara | A y B aparecen juntos como mínimos |
| AC-HU-12-03 | un producto sin precios | el consumidor compara | se indica ausencia de precios sin mínimo ni máximo |

## HU-13 · Ahorro por producto

| Identificador | Dado | Cuando | Entonces |
|---|---|---|---|
| AC-HU-13-01 | un producto a USD 2.10 y USD 2.75 sin tercer precio | el consumidor consulta el ahorro | se muestran USD 0.65 |
| AC-HU-13-02 | un producto con dos precios disponibles iguales | el consumidor consulta el ahorro | se muestran USD 0.00 |
| AC-HU-13-03 | un producto con un precio o ninguno | el consumidor consulta el ahorro | se indican datos insuficientes sin importe de ahorro |

## HU-14 · Listas personales

| Identificador | Dado | Cuando | Entonces |
|---|---|---|---|
| AC-HU-14-01 | un consumidor autenticado | crea «Semana», la renombra «Mes» y consulta sus listas | encuentra la misma lista vacía con el nombre «Mes» |
| AC-HU-14-02 | una lista propia | el consumidor intenta dejar el nombre en blanco y después elimina la lista | se rechaza el cambio de nombre y la eliminación posterior retira la lista |
| AC-HU-14-03 | una lista ajena | otro consumidor intenta leerla, compararla, editar su contenido, renombrarla o eliminarla | cada acceso se deniega sin exponer ni modificar la lista |

## HU-15 · Contenido de la lista

| Identificador | Dado | Cuando | Entonces |
|---|---|---|---|
| AC-HU-15-01 | una lista propia con dos unidades de arroz | el consumidor agrega otra unidad de arroz | queda una sola línea con tres unidades |
| AC-HU-15-02 | una lista propia | el consumidor intenta ingresar 0, −1, 1.5 o un producto inexistente | cada intento se rechaza y el contenido permanece igual |
| AC-HU-15-03 | una lista propia con un producto | el consumidor cambia su cantidad a cuatro y luego lo retira | primero se muestran cuatro unidades y después la lista vacía |

## HU-16 · Comparación de listas

| Identificador | Dado | Cuando | Entonces |
|---|---|---|---|
| AC-HU-16-01 | una lista propia con dos arroces y una leche | el consumidor compara A con precios de USD 0.10 y 0.10, B con USD 0.10 y 0.11 y C solo con arroz a USD 0.05 | A gana con USD 0.30 frente a USD 0.31 de B, el ahorro exacto es USD 0.01 y C figura incompleto por falta de leche sin total |
| AC-HU-16-02 | dos supermercados completos a USD 5.00 y otro a USD 6.00 | el propietario compara y repite la comparación tras bajar el tercer total a USD 5.00 | primero hay dos mínimos y USD 1.00 de ahorro, después hay tres mínimos y USD 0.00 de ahorro |
| AC-HU-16-03 | una lista no vacía con uno o ningún supermercado completo | el propietario compara | solo se destaca el único completo si existe y en ambos casos se indican datos insuficientes para el ahorro |
| AC-HU-16-04 | una lista vacía | el propietario la consulta | no hay totales, clasificación ni ahorro |

## HU-17 · Indicadores y gráficos comparativos

| Identificador | Dado | Cuando | Entonces |
|---|---|---|---|
| AC-HU-17-01 | un producto con precios de enero de 2025 de USD 1.00 y luego USD 2.00 en A y USD 3.00 en B, y solo en febrero USD 4.00 en A y USD 5.00 en C, sin cambios posteriores | el consumidor consulta los vigentes y filtra el dashboard por enero y ese producto | el vigente de A es USD 4.00, pero en enero las barras muestran A con USD 2.00 y B con USD 3.00, los extremos son USD 2.00 y USD 3.00 y C queda sin dato |
| AC-HU-17-02 | una categoría con arroz a USD 2.00 y 3.00 y pasta a USD 4.00 y 6.00 en A y B respectivamente el mismo día | el consumidor filtra por categoría y día y luego añade arroz y A | primero ve barras y extremos separados para arroz (USD 2.00–3.00) y pasta (USD 4.00–6.00), luego solo arroz en A con mínimo y máximo de USD 2.00 |
| AC-HU-17-03 | un producto fuera de la categoría seleccionada | el consumidor combina ambos filtros | se indica ausencia de datos y no se presentan barras ni indicadores numéricos |

## HU-18 · Gráficos históricos y variación

| Identificador | Dado | Cuando | Entonces |
|---|---|---|---|
| AC-HU-18-01 | una categoría con tres registros de arroz en A (USD 3.00, 3.50 y 4.00), dos en B (USD 4.00 y 3.00) y dos de pasta en A (USD 2.00 y 2.50) dentro del periodo, más un precio anterior del arroz en A | el consumidor filtra por categoría y periodo | se trazan los siete puntos en orden por serie, sin el precio anterior, con variaciones separadas de arroz en A (+33.33 %), arroz en B (−25.00 %) y pasta en A (+25.00 %) |
| AC-HU-18-02 | un par con un único registro en el rango | el consumidor filtra por ese par y rango | se muestra un punto y datos insuficientes para la variación |
| AC-HU-18-03 | un rango sin registros | el consumidor aplica el filtro | se indica ausencia de datos sin puntos ni porcentaje |
| AC-HU-18-04 | un rango invertido | el consumidor intenta aplicarlo al dashboard | se informa el error y no se calculan indicadores ni gráficos para ese rango |
