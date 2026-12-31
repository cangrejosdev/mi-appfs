# Mi App FS — Gestión de Tareas

Aplicación full-stack construida a partir de [software-factory-template](https://github.com/cangrejosdev/software-factory-template) siguiendo el **Golden Path**:

- **Frontend (`/frontend`):** Angular 22 (Standalone Components, Zoneless, Signals, Tailwind CSS v4, PrimeNG 22 con tema Aura).
- **Backend (`/backend`):** Node.js 24 + TypeScript + Express + Zod + `mssql` + Pino + Swagger UI (`/api/docs`).
- **Base de Datos (`/infra/db/migrations`):** Microsoft SQL Server 2022 con migraciones versionadas automáticas (`dbo.SchemaMigrations`).
- **Infraestructura (`/infra` & `.github/`):** Docker Compose, Nginx, plantillas de PR/Issues (DoD/DoR) y GitHub Actions CI.

## Módulos incluidos

- **Tareas (`/tasks` — módulo principal):** CRUD completo con prioridad (`low` | `medium` | `high`), estado (`todo` | `in_progress` | `done`), fecha límite (`dueDate`), filtros combinables (estado, prioridad, búsqueda), contadores en tiempo real y avance rápido de estado. Migración: `infra/db/migrations/002_create_tasks_table.sql`.
- **Items (`/items` — referencia de plantilla):** CRUD base en `infra/db/migrations/001_create_items_table.sql`.
- **Healthcheck (`/api/health`):** estado de API y conectividad con SQL Server.

---

## Inicio Rápido (< 5 minutos) con Docker Compose

```powershell
Copy-Item .env.example .env
# Ajusta MSSQL_SA_PASSWORD y DB_PASSWORD en .env
docker compose -f infra/docker-compose.yml up --build -d
```

| Servicio | URL |
| --- | --- |
| Frontend (Tareas / Items) | http://localhost:4200 |
| Swagger UI (OpenAPI) | http://localhost:4200/api/docs |
| Healthcheck API | http://localhost:9000/api/health |
| API Tareas | http://localhost:9000/api/tasks |

## Validación Local (equivalente a CI)

```powershell
cd backend; npm run lint; npm test; npm run build
cd ..\frontend; npm run lint; npm run test:ci; npm run build
docker compose --env-file .env.example -f infra/docker-compose.yml config -q
```

## Endpoints de Tareas (`/api/tasks`)

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/tasks?status=&priority=&search=` | Lista tareas filtradas |
| `GET` | `/api/tasks/:id` | Obtiene una tarea por ID |
| `POST` | `/api/tasks` | Crea una nueva tarea (`201`) |
| `PUT` | `/api/tasks/:id` | Actualiza una tarea existente |
| `DELETE` | `/api/tasks/:id` | Elimina una tarea por ID |
