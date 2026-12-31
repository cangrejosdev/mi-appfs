# Ciclo de Vida de Desarrollo de Software (SDLC)

Este documento define el flujo de trabajo, los criterios de entrada (**Definition of Ready**) y los criterios de salida (**Definition of Done**) para todos los cambios en este repositorio, alineados con [AGENTS.md](../AGENTS.md).

## Flujo de Trabajo

- **Rama protegida:** `main` no recibe commits directos; todo cambio ingresa mediante Pull Request (PR).
- **Convención de ramas:**
  - `feature/<descripcion-corta>` para nuevas funcionalidades.
  - `fix/<descripcion-corta>` para corrección de errores.
  - `chore/<descripcion-corta>` para mantenimiento, infraestructura o documentación.
- **Integración Continua (CI):** todo PR debe ejecutar y aprobar el pipeline de GitHub Actions (compilación, linter y pruebas) antes de poder fusionarse en `main`.
- **Revisión por pares:** se requiere aprobación de al menos un revisor antes del merge.

---

## Definition of Ready (DoR)

Una historia de usuario o tarea técnica está lista para iniciar desarrollo cuando cumple todos los puntos aplicables:

- [ ] **Objetivo claro:** la descripción explica qué se necesita, para quién y qué valor aporta.
- [ ] **Criterios de aceptación verificables:** definidos de forma concreta y comprobable (sin ambigüedades).
- [ ] **Contrato de API definido (si aplica):** ruta, método HTTP, parámetros, payload de entrada y respuesta en formato JSON estándar:
  `{ "success": boolean, "data": any, "error": string | null }`.
- [ ] **Impacto en base de datos identificado (si aplica):** tablas, índices, relaciones y migraciones SQL Server necesarias claramente especificados.
- [ ] **Requisitos de UI/UX claros (si aplica):** componentes, estados (carga, vacío, error) y estilos esperados con Angular, Tailwind CSS y PrimeNG.
- [ ] **Dependencias y variables de entorno identificadas:** bloqueos externos resueltos y nuevas variables de configuración documentadas.
- [ ] **Alcance acotado:** la tarea tiene un tamaño razonable para completarse y revisarse en un solo Pull Request.

---

## Definition of Done (DoD)

Un Pull Request se considera terminado y listo para integrarse en `main` cuando cumple todos los puntos aplicables:

- [ ] **Compilación limpia:** tanto `frontend` como `backend` compilan sin errores.
- [ ] **Linter y formateo limpios:** el código pasa el linter/formateador configurado sin errores ni advertencias nuevas.
- [ ] **Pruebas unitarias pasando:** todo código nuevo incluye pruebas unitarias para la capa `Service` y la suite completa ejecuta en verde.
- [ ] **Estándares de API y errores cumplidos:**
  - Todos los endpoints devuelven `{ "success": boolean, "data": any, "error": string | null }`.
  - Se utiliza el manejo global de errores en backend (`Node.js + TypeScript`).
  - Se utiliza el interceptor HTTP centralizado en frontend (`Angular`).
- [ ] **Sin credenciales hardcodeadas:** todos los secretos y configuraciones se leen desde variables de entorno y `.env.example` está actualizado si se agregaron nuevas variables.
- [ ] **Migraciones SQL versionadas (si aplica):** cualquier cambio de esquema en Microsoft SQL Server está incluido en `/infra/db/migrations`.
- [ ] **Documentación actualizada:** `README`, `/docs` o comentarios relevantes reflejan los cambios introducidos.
- [ ] **Revisión y CI en verde:** el PR cuenta con revisión aprobada y todos los checks de GitHub Actions están en estado exitoso antes del merge a `main`.
