# Reglas de Arquitectura — Software Factory (Golden Path)

## Stack Estándar
- **Frontend:** Angular (Standalone Components, Signals, Tailwind CSS, PrimeNG).
- **Backend:** Node.js con TypeScript con arquitectura limpia por capas (Controller, Service, Repository).
- **Base de Datos:** Microsoft SQL Server con migraciones/scripts SQL versionados.
- **Infraestructura:** Docker, docker-compose, Nginx y GitHub Actions.

## Estándares de Código y API
- Respuesta JSON estandarizada en todos los endpoints:
  `{ "success": boolean, "data": any, "error": string | null }`
- Manejo global de errores en backend y un interceptor HTTP centralizado en frontend.
- Prohibido hardcodear credenciales; usar siempre variables de entorno definidas en `.env.example`.
- Todo código nuevo debe incluir pruebas unitarias para la capa de servicio.

## Flujo de Trabajo (SDLC)
- Ramas protegidas (`main`). Todo cambio entra por Pull Request con pipeline CI en verde.
- Definition of Done (DoD): código compilando, linter limpio, pruebas pasando y documentación actualizada.
