## Resumen

Describe brevemente qué cambia este Pull Request y por qué.

## Issue relacionado

Closes #

## Tipo de cambio

- [ ] `feature`: nueva funcionalidad
- [ ] `fix`: corrección de error
- [ ] `chore`: infraestructura, dependencias, CI o documentación
- [ ] `refactor`: mejora interna sin cambio funcional

## Pruebas realizadas

Describe cómo verificaste el cambio (comandos ejecutados, endpoints probados, capturas si aplica).

## Definition of Done (DoD)

- [ ] Compilación limpia en `backend` y `frontend`
- [ ] Linter sin errores ni advertencias nuevas (`npm run lint`)
- [ ] Pruebas unitarias pasando (incluye tests para código nuevo en capa `Service`)
- [ ] Respuestas API respetan `{ "success": boolean, "data": any, "error": string | null }` y OpenAPI (`/api/docs`) actualizado si aplica
- [ ] Sin credenciales hardcodeadas; `.env.example` actualizado si se agregaron variables
- [ ] Migraciones SQL versionadas en `/infra/db/migrations` si hubo cambios de esquema
- [ ] Documentación (`README.md` / `/docs`) actualizada si aplica
- [ ] Pipeline CI en verde antes de fusionar a `main`
