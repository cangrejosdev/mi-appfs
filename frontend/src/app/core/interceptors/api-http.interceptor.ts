import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { ApiResponse } from '../models/api-response.model';

export class ApiHttpError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly payload: unknown = null,
  ) {
    super(message);
    this.name = 'ApiHttpError';
  }
}

function extractErrorMessage(error: HttpErrorResponse): string {
  if (error.status === 0) {
    return 'No se pudo conectar con el servidor API.';
  }

  const body = error.error as Partial<ApiResponse<unknown>> | null;
  if (body && typeof body.error === 'string' && body.error.trim().length > 0) {
    return body.error;
  }

  if (error.status === 404) {
    return 'El recurso solicitado no existe.';
  }

  if (error.status >= 500) {
    return 'Ocurrió un error interno en el servidor.';
  }

  return error.message || 'Error inesperado en la solicitud HTTP.';
}

export const apiHttpInterceptor: HttpInterceptorFn = (req, next) => {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (req.body !== null && !req.headers.has('Content-Type')) {
    headers['Content-Type'] = 'application/json';
  }

  const clonedRequest = req.clone({ setHeaders: headers });

  return next(clonedRequest).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        return throwError(
          () => new ApiHttpError(extractErrorMessage(error), error.status, error.error),
        );
      }

      const fallbackMessage =
        error instanceof Error ? error.message : 'Error inesperado en la solicitud HTTP.';
      return throwError(() => new ApiHttpError(fallbackMessage, 0, null));
    }),
  );
};
