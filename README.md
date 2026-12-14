# ComparePrice

Proyecto de Tópicos Especiales II de la Universidad Tecnológica de Panamá, dirigido por Diego Viña. Permite encontrar el supermercado más barato para una compra completa. Compara precios simulados de Panamá por producto, muestra su evolución y excluye del ranking las tiendas sin cobertura. El catálogo inicial incluye 30 productos, 5 categorías, 3 supermercados, 6 sucursales y 499 observaciones.

**Ejemplo.** Dos arroces y una leche cuestan USD 0.30 en Mercado Norte y USD 0.31 en Mercado Sur. Mercado Oeste carece de leche. El ahorro potencial es USD 0.01.

![Dashboard con 29 productos con datos, tres supermercados y 499 registros de precios](presentacion/capturas/dashboard.webp)

En la [prueba de uso](specs/test-report.md#metas-y-prueba-de-uso), Diego identificó a Mercado Oeste en 4 segundos. La [clasificación de la lista Prueba](presentacion/capturas/ranking-prueba-uso.webp) muestra el menor total de USD 17.30 y un ahorro potencial de USD 0.25. Consulta el [guion de cuatro minutos](presentacion/guion.md) y el [checklist](specs/checklist-entrega.md).

## Arquitectura y stack

```mermaid
flowchart LR
  V["Vite + Tailwind CSS"] -->|compila| N["Nginx · 5173"]
  N -->|SPA| R["Navegador · React 19, React Router y Recharts"]
  R -->|Fetch y JWT| H["Bun + Hono REST · 3000"]
  H --> Z["Zod, servicios y driver mongodb"]
  Z --> M[("MongoDB 7 · rs0 · mongo:27017")]
  M --> D[("mongo_data")]
```

TypeScript en ambos workspaces. El navegador usa localhost, los contenedores resuelven mongo por DNS interno. La aplicación funciona sin IA ni MCP en ejecución. Consulta la [arquitectura original y final](specs/architecture.md).

## Requisitos y preparación

Usa Git y PowerShell desde la raíz. Para Compose necesitas Docker Desktop con contenedores Linux y Docker Compose. Para desarrollo y pruebas locales instala Bun 1.3.11, Node.js LTS para Vite y un MongoDB 7 con primario rs0. Para trabajar con agentes usa VS Code, Codex y npx. Los comandos requieren una copia que incluya los Dockerfiles de entrega.

```powershell
git clone https://github.com/Diegoalevq/compareprice.git
Set-Location compareprice
git status -sb
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Omite el clon si ya tienes la copia. En una instalación nueva genera una clave privada de 32 bytes. Este ejemplo rellena solo la entrada vacía del archivo raíz sin mostrar la clave.

```powershell
$archivo = (Resolve-Path .env).Path
$texto = [IO.File]::ReadAllText($archivo)
if ($texto -match '(?m)^JWT_SECRET=(?=\r?$)') {
    $bytes = New-Object byte[] 32
    $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
    $rng.GetBytes($bytes)
    $rng.Dispose()
    $clave = [BitConverter]::ToString($bytes).Replace('-', '').ToLowerInvariant()
    [IO.File]::WriteAllText($archivo, ($texto -replace '(?m)^JWT_SECRET=(?=\r?$)', "JWT_SECRET=$clave"))
    Remove-Variable clave,bytes,texto
}
```

| Configuración | Uso |
|---|---|
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Backend privado, 64 dígitos hexadecimales minúsculos aleatorios y duración fija 3600 s. |
| `MONGODB_URI` | Backend local, URI del ejemplo con base compareprice, replicaSet=rs0 y directConnection=true. Compose usa internamente mongodb://mongo:27017/compareprice?replicaSet=rs0. |
| `MONGO_PORT`, `PORT`, `FRONTEND_PORT` | Publicaciones Compose en 127.0.0.1, por defecto 27017, 3000 y 5173. PORT también define la escucha de la API local. |
| `CORS_ORIGIN`, `VITE_API_URL` | Localmente http://localhost:5173 en .env raíz y http://localhost:3000/api en frontend/.env. En Compose se derivan de FRONTEND_PORT y PORT. Vite incrusta la URL pública al compilar. Reconstruye tras cambiarla. |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Solo para inicializar. Preferir inyección temporal al ejecutar el seed. Nunca usar prefijo VITE_ para secretos. |

## Instalación con Docker

En instalación nueva con los puertos libres ejecuta desde la raíz

```powershell
docker compose config --quiet
docker compose up --build
```

En otra terminal comprueba la salud y realiza la carga inicial antes de admitir usuarios. Para ejecución en segundo plano puedes usar `docker compose up -d --build --wait`.

```powershell
docker compose ps
docker compose exec mongodb mongosh --quiet --eval 'const h=db.hello(); print(h.setName, h.isWritablePrimary, h.me)'
Invoke-RestMethod http://localhost:3000/api/health
```

Espera tres servicios saludables, `rs0 true mongo:27017` y `status=ok`. Si falla revisa `docker compose logs --tail 100 mongodb backend`. El arranque solo inicializa el replica set cuando aún no existe. Para detener una instalación propia utiliza `docker compose down` en el proyecto correspondiente, sin borrar volúmenes. El volumen mongo_data conserva los datos al recrear contenedores del mismo proyecto. No fuerces una reconfiguración ni elimines el volumen. En instalaciones anteriores, verifica primero el respaldo y los puertos. No arranques los servidores locales y Compose completo en los mismos puertos.

## Seed y acceso

Solo en una base nueva, antes de registrar consumidores o realizar otras escrituras, elige nombre, correo y contraseña única de 8 a 128 caracteres. Abre una terminal privada y prepara los valores sin incluir la contraseña en el historial.

```powershell
$env:ADMIN_NAME = Read-Host 'Nombre del administrador'
$env:ADMIN_EMAIL = Read-Host 'Correo del administrador'
$credencial = Get-Credential -UserName $env:ADMIN_EMAIL -Message 'Contraseña inicial'
$env:ADMIN_PASSWORD = $credencial.GetNetworkCredential().Password
docker compose exec -e ADMIN_NAME -e ADMIN_EMAIL -e ADMIN_PASSWORD backend bun run seed
Remove-Item Env:ADMIN_PASSWORD,Env:ADMIN_NAME,Env:ADMIN_EMAIL
Remove-Variable credencial
```

Si las tres variables se suministraron en privado al crear el contenedor, basta con `docker compose exec backend bun run seed`. En esa modalidad permanecen en su entorno, visible para quien controle Docker. Prefiere el método temporal anterior. El seed nunca se ejecuta al arrancar. La misma marca de administrador y correo conservan los datos al repetir, incluida la contraseña anterior. Si hay datos incompatibles, detente y revisa la instalación.

Abre [ComparePrice](http://localhost:5173), entra con el administrador del seed para mantener el catálogo e importar precios. Cierra sesión y regístrate con otro correo en [/register](http://localhost:5173/register). Inicia sesión como consumidor para comparar, crear listas y ver el dashboard. Recargar la pestaña descarta el JWT en memoria.

## Instalación sin Docker

Utiliza MongoDB 7 local con replica set de un nodo. Si ya existe un primario rs0, conserva su configuración. Solo en una instalación nueva, con directorio vacío propio y puerto libre, inicia en una terminal

```powershell
$datos = Join-Path $env:LOCALAPPDATA 'ComparePriceMongo'
New-Item -ItemType Directory -Path $datos
mongod --dbpath $datos --bind_ip 127.0.0.1 --port 27017 --replSet rs0
```

En otra terminal inicializa una sola vez ese servidor nuevo y comprueba que esté listo antes de continuar.

```powershell
mongosh --quiet --eval "rs.initiate({_id:'rs0',members:[{_id:0,host:'localhost:27017'}]})"
mongosh --quiet --eval 'print(db.hello().isWritablePrimary)'
```

Como alternativa híbrida para usar solo la base de Compose, ejecuta `docker compose up -d --wait mongodb` en lugar de iniciar mongod nativo. Desde la raíz prepara el proyecto

```powershell
bun install --frozen-lockfile
if (-not (Test-Path frontend/.env)) { Copy-Item frontend/.env.example frontend/.env }
```

Para una base nueva sigue el bloque privado del seed sustituyendo la línea docker compose exec por `bun --env-file=.env backend/src/seed.ts` antes de iniciar la API. En terminales separadas, desde la raíz, ejecuta `bun run --cwd backend dev` y `bun run --cwd frontend dev`. Comprueba health y abre los mismos enlaces. Vite usa el puerto fijo 5173. Si cambias el puerto de MongoDB en el host, ajusta también las URI locales.

## Estructura y especificaciones

- `backend/src` contiene rutas, middleware, schemas, services, db, utils y seed. `backend/tests` contiene Bun Test.
- `frontend/src` contiene páginas, componentes, rutas, contexto de sesión y cliente HTTP.
- `specs/` reúne [objetivo](specs/outcome.md), [backlog](specs/backlog.md), [reglas](specs/business-rules.md), [aceptación](specs/acceptance-criteria.md), [API](specs/api.md), [datos](specs/data-model.md), [revisión](specs/code-review.md) y [bitácora](specs/ai-log.md).
- `presentacion/` incluye el guion y un [CSV de ejemplo](presentacion/demo.csv) para una copia de demostración del seed.

## Alcance y riesgos

Datos académicos simulados en USD. Sin pagos, pedidos, entregas, scraping, tiempo real, predicciones ni aplicación móvil. Un nodo permite transacciones sin redundancia. La configuración local, sin TLS ni autenticación de MongoDB, exige un equipo controlado. No exponerla públicamente.

El driver mongodb 6.22.0 conserva dos avisos pendientes, crítico de SRV y moderado de OIDC. Se usan hosts directos sin callbacks OIDC. Evaluar 7.9.0 o superior para resolver ambos, sujeto a aprobación y pruebas. Véanse los [avisos y mitigaciones](specs/code-review.md).

## Flujo multiagente

Diego dirige y revisa. ChatGPT apoya la planificación, Codex ejecuta tareas en VS Code. Las siete skills de `.agents/skills/` cubren nueve roles. Setup y DevOps comparten `setup-devops`, QA y Reviewer/Seguridad comparten `qa-reviewer`. Product Owner, Arquitecto, Backend, Frontend y Documentador usan respectivamente `product-owner`, `architect`, `backend`, `frontend` y `documenter`. Cada tarea enlaza Issue, rama, comprobaciones y decisión humana en la bitácora.

Commits de agente `[agent:ROL] tipo: descripción (#issue)` y humanos `[human] tipo: descripción`. Tipos feat, fix, test, docs, refactor y chore. Consulta [AGENTS.md](AGENTS.md).

## Abrir el proyecto con Codex

Usa ChatGPT para planificar y Codex en Visual Studio Code para trabajar en el repositorio. Cierra todas las ventanas de VS Code antes de iniciar la sesión para que el editor herede las variables de PowerShell.

1. Configura `GITHUB_TOKEN` de forma privada en el entorno de usuario de Windows y abre una nueva sesión de PowerShell en la raíz. Usa un token de GitHub limitado a este repositorio y a los permisos necesarios para la tarea. Para consultar Issues y PR basta con lectura. Evita copiar secretos en chats, archivos del proyecto o comandos del historial.
2. Define la URI de la instancia local de Compose y comprueba la presencia de ambas variables sin mostrar sus valores. El archivo `.env` de la aplicación no configura el proceso de Codex.

```powershell
$env:MDB_MCP_CONNECTION_STRING = 'mongodb://127.0.0.1:27017/compareprice?replicaSet=rs0&directConnection=true'
Test-Path Env:GITHUB_TOKEN
Test-Path Env:MDB_MCP_CONNECTION_STRING
cmd.exe /d /c npx --version
code .
```

3. Abre la extensión Codex, inicia sesión con ChatGPT y marca el proyecto como confiable en Codex tras revisar `.codex/config.toml`. Inicia una sesión nueva para cargar la configuración. Repite el paso 2 al abrir otra sesión de PowerShell. Si cambias variables, cierra el editor y vuelve a iniciarlo desde esa consola.
4. Lee `AGENTS.md` y las especificaciones pertinentes en `specs/`. Indica el rol, el Issue y la rama en la tarea. Puedes invocar una de las siete skills de `.agents/skills/` escribiendo, por ejemplo, `$setup-devops` en Codex.

## Verificar los servidores MCP

La [configuración de Codex](https://developers.openai.com/codex/mcp/) habilita ambos servidores por defecto en el proyecto de confianza. En la terminal de VS Code ejecuta `codex.cmd mcp list` y confirma que aparecen `github` y `mongodb` habilitados. Abre `codex.cmd` y usa `/mcp` para inspeccionar sus herramientas. Comprueba cada conexión con una operación de lectura explícita.

| Servidor | Funcionamiento | Solicitud de verificación en Codex |
|---|---|---|
| [GitHub](https://github.com/github/github-mcp-server) | HTTP con autenticación Bearer mediante `GITHUB_TOKEN` para Issues y PR. | Usa el MCP github para leer el título y estado del Issue #1 de Diegoalevq/compareprice. |
| [MongoDB](https://github.com/mongodb-js/mongodb-mcp-server) | Codex pasa `MDB_MCP_CONNECTION_STRING` a npx por entorno. `cmd.exe /d /c` permite ejecutar npx desde Windows. `--readOnly` limita las operaciones. | Usa el MCP mongodb para listar las bases con `list_databases` y `connectionId` igual a `preconfigured`. |


La primera ejecución de npx puede requerir acceso al registro de npm. Una lista de colecciones vacía es válida en una base nueva. Si una consulta falla, revisa la confianza del proyecto, las variables del proceso y los permisos de GitHub o el estado de Compose. Para una base remota usa una cuenta de solo lectura y configura su URI de forma privada en lugar de la local.

## Pruebas y cobertura

Desde la raíz, con las dependencias instaladas y el primario local de `rs0` disponible, ejecuta en PowerShell

```powershell
$env:MONGO_URI_TEST = 'mongodb://127.0.0.1:27017/?replicaSet=rs0&directConnection=true'
bun test
bun test --coverage
bun run typecheck
bun run --cwd frontend build
```

La ejecución con cobertura también corre las 20 pruebas. Para validar solo las 12 unitarias sin MongoDB usa `bun test backend/tests/unit.test.ts`. Sin `MONGO_URI_TEST`, Bun avisa y omite las 8 integraciones aunque termine con código 0. Comprueba siempre el recuento.

La URI de prueba solo admite el formato anterior, con puerto 27017 o 27018, sin credenciales ni nombre de base. No copies `MONGODB_URI`. Cada integración comprueba el primario, genera una base nueva `cp_test_<uuid>`, verifica su propiedad y la elimina al finalizar, incluso ante una aserción fallida. No requiere ejecutar el seed ni detener la API. Consulta el [informe de QA](specs/test-report.md).

## Flujo Git

- Vincula cada tarea a un Issue. Crea la rama desde `develop` con prefijo `feat/`, `fix/`, `test/` o `docs/`. Si la rama ya existe, continúa en ella.
- Revisa el diff, ejecuta `git diff --check` y `bun test` desde la raíz, y registra el resultado real en `specs/ai-log.md`.
- Sigue los formatos de commit de `AGENTS.md`. En el PR hacia `develop`, identifica al agente, enlaza el Issue y resume cambios y pruebas. Diego revisa e integra.
- Para entregas abre un PR de `develop` a `main`. Usa `Closes #N` cuando corresponda cerrar el Issue al integrar en la rama predeterminada. Nunca hagas push directo a `main`.

Consulta `CHANGELOG.md` para el historial de cambios.
