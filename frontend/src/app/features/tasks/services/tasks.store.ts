import { computed, inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { HealthStatus } from '../../../core/models/api-response.model';
import { HealthApi } from '../../items/services/health.api';
import { CreateTaskPayload, Task, TaskFilters, TaskPriority, TaskStatus } from '../models/task.model';
import { TasksApi } from './tasks.api';

@Injectable({ providedIn: 'root' })
export class TasksStore {
  private readonly healthApi = inject(HealthApi);
  private readonly tasksApi = inject(TasksApi);

  private readonly _health = signal<HealthStatus | null>(null);
  private readonly _checkingHealth = signal(false);
  private readonly _tasks = signal<Task[]>([]);
  private readonly _loading = signal(false);
  private readonly _saving = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _editingTask = signal<Task | null>(null);

  private readonly _statusFilter = signal<TaskStatus | null>(null);
  private readonly _priorityFilter = signal<TaskPriority | null>(null);
  private readonly _searchFilter = signal<string>('');

  readonly health = this._health.asReadonly();
  readonly checkingHealth = this._checkingHealth.asReadonly();
  readonly tasks = this._tasks.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly saving = this._saving.asReadonly();
  readonly error = this._error.asReadonly();
  readonly editingTask = this._editingTask.asReadonly();

  readonly statusFilter = this._statusFilter.asReadonly();
  readonly priorityFilter = this._priorityFilter.asReadonly();
  readonly searchFilter = this._searchFilter.asReadonly();

  readonly totalCount = computed(() => this._tasks().length);
  readonly todoCount = computed(() => this._tasks().filter((t) => t.status === 'todo').length);
  readonly inProgressCount = computed(
    () => this._tasks().filter((t) => t.status === 'in_progress').length,
  );
  readonly doneCount = computed(() => this._tasks().filter((t) => t.status === 'done').length);
  readonly hasActiveFilters = computed(
    () =>
      this._statusFilter() !== null ||
      this._priorityFilter() !== null ||
      this._searchFilter().trim().length > 0,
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

  async loadTasks(): Promise<void> {
    this._loading.set(true);
    this._error.set(null);

    const filters: TaskFilters = {
      status: this._statusFilter(),
      priority: this._priorityFilter(),
      search: this._searchFilter(),
    };

    try {
      const tasks = await firstValueFrom(this.tasksApi.getAll(filters));
      this._tasks.set(tasks);
    } catch (error) {
      this._error.set(this.toErrorMessage(error));
    } finally {
      this._loading.set(false);
    }
  }

  async setFilters(filters: TaskFilters): Promise<void> {
    if (filters.status !== undefined) {
      this._statusFilter.set(filters.status);
    }
    if (filters.priority !== undefined) {
      this._priorityFilter.set(filters.priority);
    }
    if (filters.search !== undefined) {
      this._searchFilter.set(filters.search);
    }
    await this.loadTasks();
  }

  async clearFilters(): Promise<void> {
    this._statusFilter.set(null);
    this._priorityFilter.set(null);
    this._searchFilter.set('');
    await this.loadTasks();
  }

  async saveTask(payload: CreateTaskPayload): Promise<boolean> {
    this._saving.set(true);
    this._error.set(null);
    const currentEdit = this._editingTask();

    try {
      if (currentEdit) {
        await firstValueFrom(this.tasksApi.update(currentEdit.id, payload));
        this._editingTask.set(null);
      } else {
        await firstValueFrom(this.tasksApi.create(payload));
      }
      await this.loadTasks();
      return true;
    } catch (error) {
      this._error.set(this.toErrorMessage(error));
      return false;
    } finally {
      this._saving.set(false);
    }
  }

  async updateTaskStatus(task: Task, status: TaskStatus): Promise<void> {
    this._saving.set(true);
    this._error.set(null);
    try {
      await firstValueFrom(this.tasksApi.update(task.id, { status }));
      await this.loadTasks();
    } catch (error) {
      this._error.set(this.toErrorMessage(error));
    } finally {
      this._saving.set(false);
    }
  }

  async deleteTask(id: number): Promise<void> {
    this._saving.set(true);
    this._error.set(null);
    try {
      await firstValueFrom(this.tasksApi.delete(id));
      this._tasks.update((list) => list.filter((task) => task.id !== id));
      if (this._editingTask()?.id === id) {
        this._editingTask.set(null);
      }
    } catch (error) {
      this._error.set(this.toErrorMessage(error));
    } finally {
      this._saving.set(false);
    }
  }

  selectForEdit(task: Task): void {
    this._editingTask.set(task);
    this._error.set(null);
  }

  cancelEdit(): void {
    this._editingTask.set(null);
  }

  clearError(): void {
    this._error.set(null);
  }

  private toErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'Ocurrió un error inesperado.';
  }
}
