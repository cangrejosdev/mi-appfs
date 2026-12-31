import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, of } from 'rxjs';
import { API_BASE_URL } from '../../../core/config/api.config';
import { ApiHttpError } from '../../../core/interceptors/api-http.interceptor';
import { ApiResponse, HealthStatus } from '../../../core/models/api-response.model';

@Injectable({ providedIn: 'root' })
export class HealthApi {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  checkHealth(): Observable<HealthStatus> {
    return this.http.get<ApiResponse<HealthStatus>>(`${this.apiBaseUrl}/health`).pipe(
      map((res) => {
        if (!res.data) {
          throw new Error(res.error ?? 'Respuesta de health inválida.');
        }
        return res.data;
      }),
      catchError((error: unknown) => {
        if (error instanceof ApiHttpError && error.status === 503) {
          const payload = error.payload as Partial<ApiResponse<HealthStatus>> | null;
          if (payload?.data) {
            return of({
              ...payload.data,
              message: payload.error ?? error.message,
            });
          }
        }

        const message =
          error instanceof Error ? error.message : 'No se pudo verificar el estado de la API.';

        return of<HealthStatus>({
          status: 'offline',
          service: 'software-factory-backend',
          database: 'unknown',
          timestamp: new Date().toISOString(),
          message,
        });
      }),
    );
  }
}
