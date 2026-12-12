# ComparePrice

Proyecto final de Tópicos Especiales II — UTP. Director: Diego Viña.

Compara precios de 3 supermercados de Panamá, con 30 productos en 5 categorías, historial, listas y ahorro potencial. Roles: admin y consumer. Estado: estructura inicial; funcionalidades aún no implementadas.

## Requisitos
Git, GitHub CLI (`gh`), Bun, Docker Desktop con Compose, Cursor y Node.js/npm (solo para ejecutar el MCP de MongoDB).

## Inicio local (PowerShell)
```powershell
Copy-Item .env.example .env
bun install
docker compose up -d
docker compose ps
```
MongoDB queda accesible solo desde localhost. La API y el frontend se implementarán en fases posteriores; sus scripts dev todavía no son ejecutables. Los manifiestos usan workspaces y versiones por rangos; generar y versionar bun.lock al instalar por primera vez. `bun test` se habilita al incorporar las primeras pruebas reales.

## MCP en Cursor
Crear un token personal de GitHub de alcance limitado al repositorio, con permisos Issues y Pull requests de lectura/escritura y Contents de lectura/escritura si se necesita modificar ramas/archivos. No pegarlo en el repositorio ni en chats. En PowerShell:
```powershell
$secret = Read-Host 'Token GitHub' -AsSecureString
$env:GITHUB_TOKEN = [System.Net.NetworkCredential]::new('', $secret).Password
$env:MONGODB_MCP_URI = 'mongodb://127.0.0.1:27017/compareprice'
```
Cerrar Cursor por completo y abrirlo desde esa misma sesión (`cursor .`) para heredar variables. El MCP de MongoDB es de solo lectura; la URI anterior sirve únicamente para la instancia local de desarrollo, sin autenticación y ligada a localhost. Para Atlas utilizar un usuario de solo lectura y su URI privada. Activar y verificar ambos servidores en Cursor Settings > Tools & MCP. Las variables del proceso no se cargan automáticamente desde .env.

Referencias: https://github.com/github/github-mcp-server y https://github.com/mongodb-js/mongodb-mcp-server.

## Publicación inicial
El ZIP de entrega incluye .git y las ramas main/develop. Extraerlo completo, sin omitir archivos ocultos. Desde la raíz:
```powershell
git status
git branch
gh auth login
gh repo create compareprice --private --source=. --remote=origin --push
git push -u origin develop
git switch develop
```
Usar un repositorio vacío nuevo; no inicializarlo con otro README. Si ya existe, comprobar su contenido antes de conectar el remoto. Configurar protección de main (según plan disponible), exigir PR y revisión humana. Crear Issues antes de las siguientes tareas. No hacer push directo a main después del arranque.

## Organización
AGENTS.md: reglas y roles. .cursor: skills y MCP. specs: contratos y bitácora. backend: API y pruebas. frontend: interfaz. Consultar CHANGELOG.md para cambios.
