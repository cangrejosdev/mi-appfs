# Software Factory Template

Plantilla monorepo **Golden Path** lista para producción con arquitectura limpia, contenedorización, migraciones SQL automáticas y versionadas, documentación OpenAPI/Swagger, logging estructurado y pipeline CI en GitHub Actions.

## Stack Estándar

- **Frontend (`/frontend`):** Angular 22 (Standalone Components, Zoneless, Signals, Tailwind CSS v4, **PrimeNG 22** con tema Aura y PrimeIcons, Vitest, ESLint).
- **Backend (`/backend`):** Node.js 24 + TypeScript + Express + Zod + `mssql` + **Pino** (`pino-http`) + **Swagger UI** (arquitectura en capas: `Controller` → `Service` → `Repository`).
- **Base de Datos (`/infra/db/migrations`):** Microsoft SQL Server 2022 con runner automático de migraciones versionadas (`dbo.SchemaMigrations`).
- **Infraestructura (`/infra` & `.github/`):** Docker, Docker Compose, Nginx, plantillas de PR/Issues (DoD/DoR) y GitHub Actions.

## Estructura del Repositorio

```text
.
├── .github/
│   ├── workflows/ci.yml           # Pipeline CI (PR y push a main)
│   ├── pull_request_template.md   # Plantilla de PR con checklist DoD
│   └── ISSUE_TEMPLATE/            # Plantillas de Feature (DoR) y Bug
├── backend/                       # API Node.js + TypeScript (Controller, Service, Repository)
├── frontend/                      # SPA Angular 22 (Standalone, Signals, Tailwind, PrimeNG)
├── infra/
│   ├── docker-compose.yml         # SQL Server + Backend + Frontend (Nginx)
│   ├── db/migrations/             # Migraciones SQL Server versionadas (ejecución automática)
│   └── nginx/default.conf         # Servidor SPA + reverse proxy /api/
├── docs/sdlc.md                   # Flujo SDLC, Definition of Ready (DoR) y Definition of Done (DoD)
├── .env.example                   # Plantilla de variables de entorno (sin secretos reales)
└── AGENTS.md                      # Reglas de arquitectura del proyecto
```

---

## Inicio Rápido (< 5 minutos) con Docker Compose

### Requisitos previos
- Docker y Docker Compose v2.

### 1. Crear archivo `.env`

**PowerShell (Windows):**
```powershell
Copy-Item .env.example .env
```

**Bash (Linux / macOS):**
```bash
cp .env.example .env
```

Edita `.env` y define contraseñas seguras en `MSSQL_SA_PASSWORD` y `DB_PASSWORD` (mínimo 8 caracteres, mayúscula, minúscula, número y símbolo).

### 2. Levantar todos los servicios

```bash
docker compose -f infra/docker-compose.yml up --build -d
```

> `infra/docker-compose.yml` carga automáticamente el `.env` de la raíz del repositorio y monta `./db/migrations` en el backend para aplicar automáticamente cualquier migración SQL pendiente al iniciar.

### 3. Verificar que todo esté operativo

| Servicio | URL |
| --- | --- |
| Frontend (Angular + PrimeNG + Nginx) | http://localhost:4200 |
| Backend Healthcheck | http://localhost:9000/api/health |
| Backend CRUD Items | http://localhost:9000/api/items |
| Swagger UI (OpenAPI) | http://localhost:9000/api/docs (o vía Nginx: http://localhost:4200/api/docs) |
| Especificación OpenAPI JSON | http://localhost:9000/api/docs.json |

### 4. Detener el entorno

```bash
# Detener conservando datos de SQL Server
docker compose -f infra/docker-compose.yml down

# Detener y eliminar también el volumen persistente de SQL Server
docker compose -f infra/docker-compose.yml down -v
```

---

## Desarrollo Local (sin contenedorizar Frontend/Backend)

### Requisitos previos
- Node.js `^22.22.3` o `24+` (recomendado **Node 24**).
- Docker (para levantar Microsoft SQL Server).

1. Copia `.env.example` a `.env`, ajusta las contraseñas y cambia `DB_HOST=sqlserver` por `DB_HOST=localhost`.
2. Levanta solo SQL Server:
   ```bash
   docker compose -f infra/docker-compose.yml up -d sqlserver
   ```
3. Inicia el **backend** (terminal 1; aplica migraciones al arrancar):
   ```bash
   cd backend
   npm ci
   npm run dev
   ```
   También puedes ejecutar las migraciones manualmente en cualquier momento con:
   ```bash
   npm run db:migrate
   ```
4. Inicia el **frontend** (terminal 2, usa `proxy.conf.json` hacia `http://localhost:9000`):
   ```bash
   cd frontend
   npm ci
   npm start
   ```

---

## Migraciones SQL Versionadas

- Agrega nuevos archivos `.sql` numerados en `infra/db/migrations/` (por ejemplo `002_add_items_index.sql`).
- El runner en `backend/src/config/migrations.ts`:
  - Registra cada migración aplicada (versión + checksum SHA-256) en `dbo.SchemaMigrations`.
  - Separa batches por `GO` y ejecuta cada archivo dentro de una transacción (`commit` / `rollback`).
  - Se ejecuta automáticamente al iniciar el backend o de forma manual con `npm run db:migrate`.

---

## Validación y CI (Definition of Done)

Estos comandos replican exactamente el pipeline definido en [.github/workflows/ci.yml](.github/workflows/ci.yml):

```bash
# Backend
cd backend && npm run lint && npm test && npm run build

# Frontend
cd frontend && npm run lint && npm run test:ci && npm run build

# Docker Compose
docker compose --env-file .env.example -f infra/docker-compose.yml config -q
```

> **En PowerShell 5.1:** sustituye `&&` por `;` (por ejemplo: `cd backend; npm run lint; npm test; npm run build`).

---

## Contrato API de Referencia

Todos los endpoints devuelven la estructura JSON estandarizada:

```json
{ "success": true, "data": {}, "error": null }
```

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/health` | Estado de la API y conectividad a SQL Server (`200` / `503`) |
| `GET` | `/api/docs` | Documentación interactiva Swagger UI |
| `GET` | `/api/docs.json` | Especificación OpenAPI 3.0 en JSON |
| `GET` | `/api/items` | Lista todos los items |
| `GET` | `/api/items/:id` | Obtiene un item por ID |
| `POST` | `/api/items` | Crea un nuevo item |
| `PUT` | `/api/items/:id` | Actualiza un item existente |
| `DELETE` | `/api/items/:id` | Elimina un item por ID |

## Documentación Relacionada

- [AGENTS.md](AGENTS.md) — Reglas de arquitectura y estándares del Golden Path.
- [docs/sdlc.md](docs/sdlc.md) — Flujo de trabajo, Definition of Ready (DoR) y Definition of Done (DoD).
- [.github/pull_request_template.md](.github/pull_request_template.md) — Checklist DoD para Pull Requests.
- [.github/workflows/ci.yml](.github/workflows/ci.yml) — Pipeline de integración continua.
