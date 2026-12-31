import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { API_BASE_URL } from '../../../core/config/api.config';
import { ApiResponse } from '../../../core/models/api-response.model';
import { CreateTaskPayload, Task, TaskFilters, UpdateTaskPayload } from '../models/task.model';

function unwrapResponse<T>(res: ApiResponse<T>): T {
  if (!res.success || res.data === null) {
    throw new Error(res.error ?? 'La operación no devolvió datos válidos.');
  }
  return res.data;
}

@Injectable({ providedIn: 'root' })
export class TasksApi {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  getAll(filters: TaskFilters = {}): Observable<Task[]> {
    let params = new HttpParams();

    if (filters.status) {
      params = params.set('status', filters.status);
    }
    if (filters.priority) {
      params = params.set('priority', filters.priority);
    }
    const search = filters.search?.trim();
    if (search) {
      params = params.set('search', search);
    }

    return this.http
      .get<ApiResponse<Task[]>>(`${this.apiBaseUrl}/tasks`, { params })
      .pipe(map((res) => unwrapResponse(res)));
  }

  create(payload: CreateTaskPayload): Observable<Task> {
    return this.http
      .post<ApiResponse<Task>>(`${this.apiBaseUrl}/tasks`, payload)
      .pipe(map((res) => unwrapResponse(res)));
  }

  update(id: number, payload: UpdateTaskPayload): Observable<Task> {
    return this.http
      .put<ApiResponse<Task>>(`${this.apiBaseUrl}/tasks/${id}`, payload)
      .pipe(map((res) => unwrapResponse(res)));
  }

  delete(id: number): Observable<{ deleted: boolean; id: number }> {
    return this.http
      .delete<ApiResponse<{ deleted: boolean; id: number }>>(`${this.apiBaseUrl}/tasks/${id}`)
      .pipe(map((res) => unwrapResponse(res)));
  }
}
