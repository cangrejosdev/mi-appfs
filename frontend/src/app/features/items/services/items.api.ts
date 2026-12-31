import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { API_BASE_URL } from '../../../core/config/api.config';
import { ApiResponse } from '../../../core/models/api-response.model';
import { CreateItemPayload, Item, UpdateItemPayload } from '../models/item.model';

function unwrapResponse<T>(res: ApiResponse<T>): T {
  if (!res.success || res.data === null) {
    throw new Error(res.error ?? 'La operación no devolvió datos válidos.');
  }
  return res.data;
}

@Injectable({ providedIn: 'root' })
export class ItemsApi {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  getAll(): Observable<Item[]> {
    return this.http
      .get<ApiResponse<Item[]>>(`${this.apiBaseUrl}/items`)
      .pipe(map((res) => unwrapResponse(res)));
  }

  create(payload: CreateItemPayload): Observable<Item> {
    return this.http
      .post<ApiResponse<Item>>(`${this.apiBaseUrl}/items`, payload)
      .pipe(map((res) => unwrapResponse(res)));
  }

  update(id: number, payload: UpdateItemPayload): Observable<Item> {
    return this.http
      .put<ApiResponse<Item>>(`${this.apiBaseUrl}/items/${id}`, payload)
      .pipe(map((res) => unwrapResponse(res)));
  }

  delete(id: number): Observable<{ deleted: boolean; id: number }> {
    return this.http
      .delete<ApiResponse<{ deleted: boolean; id: number }>>(`${this.apiBaseUrl}/items/${id}`)
      .pipe(map((res) => unwrapResponse(res)));
  }
}
