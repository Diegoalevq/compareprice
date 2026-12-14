# ComparePrice · Resultado esperado

## Problema y objetivo

En Panamá, encontrar el precio más bajo de un producto no basta para saber dónde cuesta menos la compra completa. Si faltan precios, una suma parcial puede inducir a elegir mal.

El objetivo es comparar una misma compra entre supermercados con los precios registrados, cuantificar el ahorro potencial y mostrar cómo cambian los precios con el tiempo.

## Usuarios y alcance

- El consumidor (`consumer`) se registra, inicia sesión, busca y filtra el catálogo, consulta establecimientos, compara precios e históricos, gestiona listas propias y explora indicadores y gráficos con filtros.
- El administrador (`admin`) accede con su cuenta inicial y mantiene productos, categorías, supermercados, sucursales informativas y precios manualmente o, para los precios, por CSV.
- La web académica abarca 3 supermercados, 30 productos, 5 categorías y esos dos roles. Quedan fuera compras en línea, pagos, entregas, scraping, tiempo real, predicción con IA y aplicación móvil.

## Resultado esperado y medición

El consumidor podrá identificar dónde comprar toda su lista al menor costo, reconocer empates y distinguir un ahorro de cero de una comparación sin datos suficientes.

El [informe de QA](test-report.md) registra las seis metas técnicas verificadas. **Meta de uso alcanzada el 14 de diciembre de 2026.** Diego comunicó que tardó 4 segundos desde que abrió la lista guardada Prueba hasta identificar a Mercado Oeste como único ganador (USD 17.30). El escenario contemplaba diez productos distintos. La [clasificación de Prueba](../presentacion/capturas/ranking-prueba-uso.webp) muestra tres supermercados completos y USD 0.25 de ahorro potencial. El [checklist de entrega](checklist-entrega.md) reúne las evidencias y limitaciones.

| Meta | Cómo verificarla |
|---|---|
| Comparar en menos de 60 segundos | En una prueba de uso, cronometrar desde que el consumidor abre una lista guardada de 10 productos distintos hasta que identifica el supermercado completo más barato. |
| Acertar el mínimo | Contrastar la selección y los empates con sumas manuales en casos con y sin faltantes. Exigir coincidencia en todos los casos. |
| Calcular el ahorro | Contrastar producto y lista con las diferencias manuales al centavo. Con menos de dos opciones válidas exigir el aviso de insuficiencia. |
| Mostrar la evolución | Verificar que fechas, importes y variación coincidan con la serie almacenada dentro del rango elegido. |
| Importar con reporte | Procesar un CSV mixto y cotejar cambios, recuentos, filas y motivos contra el archivo preparado. |
| Respetar el alcance | Contar en la demostración 3 supermercados, 30 productos, 5 categorías y 2 roles. |
| Validar en QA | Ejecutar y documentar entre 15 y 20 pruebas automatizadas con Bun Test y revisar sus resultados. |

Consultar las [reglas](business-rules.md), las [18 historias](backlog.md) y sus [criterios](acceptance-criteria.md).
