# Reglas de negocio

Alcance de la demostración · 3 supermercados, 30 productos, 5 categorías y roles `admin` y `consumer`.

## Usuarios y permisos

- **BR-01** El registro público exige correo válido y único tras quitar espacios exteriores y convertir a minúsculas, y contraseña de al menos ocho caracteres. Solo crea consumer. No ofrece selección de rol y rechaza solicitudes de privilegios admin.
- **BR-02** El rol admin se crea solo con los datos iniciales. Para ambos roles se normaliza el correo como en BR-01 al iniciar sesión. Un correo desconocido y una contraseña incorrecta deniegan el acceso con el mismo mensaje genérico. Guardar las contraseñas exclusivamente mediante hash seguro, nunca en texto plano. Ninguna respuesta puede incluir contraseñas ni hashes.
- **BR-03** Toda operación protegida comprueba identidad y permisos en cada solicitud. Sin sesión válida o permiso, deniega el acceso sin revelar datos protegidos ni aplicar cambios.
- **BR-04** Solo admin puede crear, editar y eliminar categorías, productos, supermercados, sucursales y precios, e importar precios.
- **BR-05** El consumidor autenticado consulta catálogo, establecimientos, comparador, historial y dashboard. Solo el consumidor propietario puede consultar, comparar o modificar sus listas, incluso al acceder directamente a una de ellas.

## Productos y establecimientos

- **BR-06** Cada producto pertenece a una categoría existente. Se bloquea el borrado de categorías con productos. El nombre completo identifica el mismo producto entre supermercados e incluye marca y presentación cuando sean necesarias para distinguirlo. Al crear o editar, rechazar nombres vacíos, ambiguos o duplicados. Para comprobar unicidad, ignorar espacios exteriores y diferencias entre mayúsculas y minúsculas.
- **BR-07** El catálogo permite buscar por parte del nombre sin distinguir mayúsculas y filtrar por categoría. Al combinar ambos se exige coincidencia con los dos.
- **BR-08** Cada supermercado tiene nombre único. Al crear o editar, rechazar nombres vacíos o duplicados tras quitar espacios exteriores e ignorar diferencias entre mayúsculas y minúsculas. Cada sucursal pertenece a un supermercado existente y es informativa. La consulta agrupa sucursales por supermercado. Los precios corresponden al supermercado y nunca a la sucursal.
- **BR-09** Se bloquea la eliminación de productos presentes en cualquier lista, incluso con confirmación. Las listas permanecen intactas.
- **BR-10** Para eliminar un producto libre de listas o un supermercado con dependencias, se informa de los precios afectados, incluido el historial, y de las sucursales afectadas en el caso del supermercado. Solo con confirmación explícita del administrador se eliminan en cascada junto al registro principal. Cancelar conserva todo. Sin dependencias se permite el borrado directo.

## Precios

- **BR-11** Cada precio corresponde a un producto y un supermercado existentes. Se expresa en USD, debe ser mayor que cero y admite hasta dos decimales. Todos los cálculos monetarios deben ser exactos al centavo, sin diferencias por imprecisión de punto flotante. Mostrar todos los importes con dos decimales.
- **BR-12** La fecha debe existir y no superar el día actual en Panamá.
- **BR-13** Solo hay un registro por producto, supermercado y fecha. Registrar la misma combinación sustituye su importe. Una fecha distinta conserva los demás registros.
- **BR-14** El precio vigente de cada producto y supermercado es el de fecha más reciente hasta hoy en Panamá, independientemente del orden de carga. Al eliminar un precio se recalcula la vigencia con los restantes.
- **BR-15** Un precio ausente se indica como tal. Nunca se sustituye por cero, promedios ni valores inventados.

## Comparador

- **BR-16** Para cada producto se muestran los precios vigentes por supermercado, el mínimo y el máximo disponibles y todos los supermercados empatados en el mínimo.
- **BR-17** Con dos o más precios disponibles, el ahorro unitario es máximo menos mínimo, exacto al centavo. Si coinciden, mostrar USD 0.00. Con un solo precio, mostrarlo e indicar datos insuficientes para el ahorro. Sin precios no se muestran extremos ni ahorro.

## Listas de compras

- **BR-18** El propietario puede crear, consultar, renombrar y eliminar listas con nombre no vacío. Puede agregar productos existentes, cambiar cantidades y retirar productos.
- **BR-19** Las cantidades son enteros positivos. Agregar de nuevo el mismo producto suma unidades a su cantidad.
- **BR-20** Una lista vacía no genera comparación, clasificación ni ahorro.
- **BR-21** Para cada supermercado completo, sumar el precio vigente de cada producto multiplicado por su cantidad, con exactitud al centavo. Si falta algún precio, marcar el supermercado como incompleto e indicar los productos faltantes sin mostrar un total.
- **BR-22** Clasificar solo supermercados completos por costo ascendente y destacar todos los que compartan el mínimo. Si ninguno está completo, no hay ganador.
- **BR-23** Con al menos dos supermercados completos, el ahorro de lista es el mayor total completo menos el menor. Si todos los totales completos coinciden, mostrar USD 0.00. Con menos de dos completos indicar datos insuficientes y omitir el ahorro.

## Historial y dashboard

- **BR-24** La fecha inicial debe ser anterior o igual a la final. Ambos extremos se incluyen. Sin rango se toma todo el historial.
- **BR-25** Ordenar los precios de cada producto y supermercado por fecha ascendente. Con dos o más registros en el rango, la variación porcentual es (último precio − primer precio) / primer precio × 100. Mostrar el porcentaje redondeado a dos decimales.
- **BR-26** Con un registro, mostrar el punto e indicar datos insuficientes para la variación. Sin registros, indicar ausencia de datos sin dibujar puntos ni asignar ceros.
- **BR-27** Aplicar conjuntamente los filtros de producto, categoría, supermercado y fechas a todos los indicadores y gráficos. Usar solo registros almacenados dentro del rango, sin completar series ni indicadores con precios externos. Incluso al filtrar una categoría, separar los resultados por producto. Nunca mezclar productos para calcular mínimos, máximos, ahorros o variaciones.
- **BR-28** El precio comparativo del periodo es el último por fecha dentro del rango para cada producto y supermercado. Puede diferir del vigente de BR-14. Por producto, mostrar esos precios en barras y calcular el mínimo y el máximo solo sobre ellos. Para cada par, trazar en orden todos los registros del periodo y calcular la variación según BR-25 y BR-26.

## Importación CSV

- **BR-29** Solo admin importa CSV con encabezado obligatorio `producto,supermercado,precio,fecha`. Si falta una columna obligatoria, rechazar el archivo antes de procesar filas.
- **BR-30** Resolver producto y supermercado por nombre exacto tras quitar espacios exteriores tanto del campo CSV como del nombre registrado. La coincidencia distingue mayúsculas y minúsculas. Rechazar referencias desconocidas o ambiguas sin crear productos ni supermercados.
- **BR-31** Validar cada fila por separado con las reglas de precios, punto decimal y fecha YYYY-MM-DD. Rechazar filas incompletas o inválidas y continuar con las válidas.
- **BR-32** Procesar en orden de archivo. Cada fila válida crea o actualiza según la combinación única y cuenta como aceptada. Para duplicados prevalece la última fila válida, aunque siga una inválida.
- **BR-33** Informar total de filas procesadas (aceptadas + rechazadas), ambos subtotales y, por rechazo, número de fila y motivo. El encabezado ocupa la fila 1 y no se cuenta como dato.

## Ejemplos de cálculo

- **Producto.** A ofrece arroz a USD 2.10 y B a USD 2.75. C carece de precio. El ahorro unitario es 2.75 − 2.10 = USD 0.65.
- **Lista.** Para dos arroces y una leche, A suma 2 × 2.00 + 1 × 1.00 = USD 5.00 y B suma 2 × 2.50 + 1 × 1.00 = USD 6.00. En C el arroz cuesta USD 1.00 y falta la leche. C queda fuera de la comparación. Gana A y el ahorro es 6.00 − 5.00 = USD 1.00.
- **Variación.** Si en A el primer precio del arroz del periodo es USD 2.00 y el último es USD 2.50, la variación es (2.50 − 2.00) / 2.00 × 100 = +25.00 %.
