import { computed, inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { HealthStatus } from '../../../core/models/api-response.model';
import { CreateItemPayload, Item } from '../models/item.model';
import { HealthApi } from './health.api';
import { ItemsApi } from './items.api';

@Injectable({ providedIn: 'root' })
export class ItemsStore {
  private readonly healthApi = inject(HealthApi);
  private readonly itemsApi = inject(ItemsApi);

  private readonly _health = signal<HealthStatus | null>(null);
  private readonly _checkingHealth = signal(false);
  private readonly _items = signal<Item[]>([]);
  private readonly _loading = signal(false);
  private readonly _saving = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _editingItem = signal<Item | null>(null);

  readonly health = this._health.asReadonly();
  readonly checkingHealth = this._checkingHealth.asReadonly();
  readonly items = this._items.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly saving = this._saving.asReadonly();
  readonly error = this._error.asReadonly();
  readonly editingItem = this._editingItem.asReadonly();

  readonly totalCount = computed(() => this._items().length);
  readonly activeCount = computed(
    () => this._items().filter((item) => item.status === 'active').length,
  );

  async checkHealth(): Promise<void> {
    this._checkingHealth.set(true);
    try {
      const status = await firstValueFrom(this.healthApi.checkHealth());
      this._health.set(status);
    } finally {
      this._checkingHealth.set(false);
    }
  }

  async loadItems(): Promise<void> {
    this._loading.set(true);
    this._error.set(null);
    try {
      const items = await firstValueFrom(this.itemsApi.getAll());
      this._items.set(items);
    } catch (error) {
      this._error.set(this.toErrorMessage(error));
    } finally {
      this._loading.set(false);
    }
  }

  async saveItem(payload: CreateItemPayload): Promise<boolean> {
    this._saving.set(true);
    this._error.set(null);
    const currentEdit = this._editingItem();

    try {
      if (currentEdit) {
        const updated = await firstValueFrom(this.itemsApi.update(currentEdit.id, payload));
        this._items.update((list) =>
          list.map((item) => (item.id === updated.id ? updated : item)),
        );
        this._editingItem.set(null);
      } else {
        const created = await firstValueFrom(this.itemsApi.create(payload));
        this._items.update((list) => [created, ...list]);
      }
      return true;
    } catch (error) {
      this._error.set(this.toErrorMessage(error));
      return false;
    } finally {
      this._saving.set(false);
    }
  }

  async deleteItem(id: number): Promise<void> {
    this._saving.set(true);
    this._error.set(null);
    try {
      await firstValueFrom(this.itemsApi.delete(id));
      this._items.update((list) => list.filter((item) => item.id !== id));
      if (this._editingItem()?.id === id) {
        this._editingItem.set(null);
      }
    } catch (error) {
      this._error.set(this.toErrorMessage(error));
    } finally {
      this._saving.set(false);
    }
  }

  selectForEdit(item: Item): void {
    this._editingItem.set(item);
    this._error.set(null);
  }

  cancelEdit(): void {
    this._editingItem.set(null);
  }

  clearError(): void {
    this._error.set(null);
  }

  private toErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'Ocurrió un error inesperado.';
  }
}
