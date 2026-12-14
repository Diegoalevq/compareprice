# ComparePrice

Proyecto final de Tópicos Especiales II de la Universidad Tecnológica de Panamá, dirigido por Diego Viña.

ComparePrice comparará precios de 3 supermercados de Panamá para 30 productos en 5 categorías. Incluirá historial, listas de compras y ahorro potencial para los roles `admin` y `consumer`. La estructura inicial está lista. La API y la interfaz siguen pendientes de implementación.

## Preparar Windows y PowerShell

Instala Git, Bun, Docker Desktop con Compose, Node.js LTS con npm y npx, Visual Studio Code, la [extensión oficial de Codex](https://developers.openai.com/codex/ide/) y la [CLI de Codex](https://developers.openai.com/codex/cli/) para las comprobaciones. Node.js se usa para ejecutar el servidor MCP de MongoDB. El proyecto usa Bun.

Si ya tienes el repositorio, abre PowerShell en su raíz. Para obtener una copia nueva, ejecuta lo siguiente una sola vez.

```powershell
git clone https://github.com/Diegoalevq/compareprice.git
Set-Location compareprice
```

Inicia Docker Desktop, comprueba la rama y prepara los workspaces de backend y frontend.

Si vienes del modo standalone, comprueba las bases y respalda el volumen antes de actualizar. Si hay datos de aplicación, espera a tener un respaldo verificado y autorización del director antes de ejecutar `up`.

```powershell
git status -sb
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
bun install
docker compose up -d --wait mongodb
docker compose ps
```

## MongoDB 7 local

Compose inicia únicamente el servicio `mongodb`.

El arranque espera un ping e inicializa `rs0` solo ante `NotYetInitialized`. En reinicios verifica la configuración existente sin modificarla. El alias interno `mongo` identifica al único miembro. El estado `healthy` indica que ya hay un primario escribible. Un nodo permite transacciones, pero carece de redundancia.

```powershell
docker compose exec mongodb mongosh --quiet --eval 'const h=db.hello(); print(h.setName, h.isWritablePrimary, h.me)'
```

El resultado esperado es `rs0 true mongo:27017`. Si falla, consulta `docker compose logs --tail 100 mongodb` y revisa `rs.conf()` desde mongosh. Evita reinicializar o forzar la configuración.

- **Windows** publica solo `127.0.0.1:27017`. Si ya tienes un `.env`, actualiza únicamente `MONGODB_URI` a `mongodb://127.0.0.1:27017/compareprice?replicaSet=rs0&directConnection=true`. La conexión directa evita resolver el alias interno desde Windows.
- **Futuro backend en Compose** usará `mongodb://mongo:27017/compareprice?replicaSet=rs0`.
- **Reinicio** con `docker compose restart mongodb`. Espera a que `docker compose ps` muestre `healthy`. Para detener y volver a iniciar, usa `docker compose down` y luego `docker compose up -d --wait mongodb` desde el mismo proyecto. Conserva `mongo_data` en `/data/db`.
- **Puerto ocupado**. Comprueba `docker compose ps` y ejecuta `Get-NetTCPConnection -LocalPort 27017 -State Listen | Select-Object LocalAddress, OwningProcess`. Identifica el proceso con `Get-Process -Id <PID>`. Si es otro servicio, puedes cambiar la publicación local a `127.0.0.1:27018:27017` y usar 27018 en las dos URI de Windows (aplicación y MCP). Mantén el puerto interno 27017.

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

El 12 de diciembre de 2026 se verificaron ambos servidores. GitHub MCP permitió consultar el repositorio privado y el Issue #1. MongoDB MCP devolvió `admin`, `config` y `local`. La base `compareprice` aún no tenía datos y no aparecía en la lista.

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
