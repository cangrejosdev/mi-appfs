import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { Task, TaskFilters, TaskPriority, TaskStatus } from '../models/task.model';

interface FilterOption<T> {
  label: string;
  value: T;
}

@Component({
  selector: 'app-tasks-table',
  imports: [DatePipe, FormsModule, ButtonModule, InputTextModule, SelectModule, TableModule, TagModule],
  template: `
    <section class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div class="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
        <h2 class="text-base font-semibold text-slate-900">Listado de tareas</h2>

        <div class="flex flex-wrap items-center gap-2">
          <input
            pInputText
            type="search"
            placeholder="Buscar..."
            class="w-48"
            [ngModel]="searchFilter()"
            (ngModelChange)="onSearchChange($event)"
          />
          <p-select
            placeholder="Estado"
            [options]="statusFilterOptions"
            optionLabel="label"
            optionValue="value"
            [showClear]="true"
            appendTo="body"
            styleClass="w-40"
            [ngModel]="statusFilter()"
            (ngModelChange)="filterChange.emit({ status: $event ?? null })"
          />
          <p-select
            placeholder="Prioridad"
            [options]="priorityFilterOptions"
            optionLabel="label"
            optionValue="value"
            [showClear]="true"
            appendTo="body"
            styleClass="w-36"
            [ngModel]="priorityFilter()"
            (ngModelChange)="filterChange.emit({ priority: $event ?? null })"
          />
          @if (hasActiveFilters()) {
            <p-button
              type="button"
              label="Limpiar"
              icon="pi pi-filter-slash"
              severity="secondary"
              [text]="true"
              size="small"
              (onClick)="clearFilters.emit()"
            />
          }
          <p-button
            type="button"
            icon="pi pi-refresh"
            aria-label="Recargar"
            severity="secondary"
            [outlined]="true"
            size="small"
            [loading]="loading()"
            (onClick)="reload.emit()"
          />
        </div>
      </div>

      <p-table
        [value]="tasks()"
        [loading]="loading()"
        dataKey="id"
        [tableStyle]="{ 'min-width': '48rem' }"
      >
        <ng-template #header>
          <tr>
            <th>ID</th>
            <th>Título</th>
            <th>Prioridad</th>
            <th>Estado</th>
            <th>Fecha límite</th>
            <th class="text-right">Acciones</th>
          </tr>
        </ng-template>

        <ng-template #body let-task>
          <tr>
            <td class="font-mono text-xs text-slate-500">#{{ task.id }}</td>
            <td>
              <div class="font-medium text-slate-900">{{ task.title }}</div>
              @if (task.description) {
                <div class="max-w-sm truncate text-xs text-slate-500">{{ task.description }}</div>
              }
            </td>
            <td>
              <p-tag
                [value]="priorityLabel(task.priority)"
                [severity]="prioritySeverity(task.priority)"
              />
            </td>
            <td>
              <p-tag
                [value]="statusLabel(task.status)"
                [severity]="statusSeverity(task.status)"
              />
            </td>
            <td class="text-xs text-slate-600">
              {{ task.dueDate ? (task.dueDate | date: 'mediumDate' : 'UTC') : '—' }}
            </td>
            <td class="text-right">
              <div class="inline-flex items-center gap-1">
                @if (nextStatus(task.status); as next) {
                  <p-button
                    type="button"
                    [icon]="next === 'done' ? 'pi pi-check' : 'pi pi-arrow-right'"
                    [ariaLabel]="'Mover a ' + statusLabel(next)"
                    severity="success"
                    [text]="true"
                    size="small"
                    (onClick)="statusChange.emit({ task, status: next })"
                  />
                }
                <p-button
                  type="button"
                  icon="pi pi-pencil"
                  aria-label="Editar"
                  severity="secondary"
                  [text]="true"
                  size="small"
                  (onClick)="edit.emit(task)"
                />
                <p-button
                  type="button"
                  icon="pi pi-trash"
                  aria-label="Eliminar"
                  severity="danger"
                  [text]="true"
                  size="small"
                  (onClick)="remove.emit(task.id)"
                />
              </div>
            </td>
          </tr>
        </ng-template>

        <ng-template #emptymessage>
          <tr>
            <td colspan="6" class="px-5 py-10 text-center text-sm text-slate-500">
              @if (hasActiveFilters()) {
                No hay tareas que coincidan con los filtros seleccionados.
              } @else {
                No hay tareas registradas todavía. Crea la primera usando el formulario superior.
              }
            </td>
          </tr>
        </ng-template>
      </p-table>
    </section>
  `,
})
export class TasksTableComponent {
  readonly tasks = input.required<Task[]>();
  readonly loading = input<boolean>(false);
  readonly statusFilter = input<TaskStatus | null>(null);
  readonly priorityFilter = input<TaskPriority | null>(null);
  readonly searchFilter = input<string>('');
  readonly hasActiveFilters = input<boolean>(false);

  readonly edit = output<Task>();
  readonly remove = output<number>();
  readonly statusChange = output<{ task: Task; status: TaskStatus }>();
  readonly filterChange = output<TaskFilters>();
  readonly clearFilters = output<void>();
  readonly reload = output<void>();

  protected readonly statusFilterOptions: FilterOption<TaskStatus>[] = [
    { label: 'Por hacer', value: 'todo' },
    { label: 'En progreso', value: 'in_progress' },
    { label: 'Completada', value: 'done' },
  ];

  protected readonly priorityFilterOptions: FilterOption<TaskPriority>[] = [
    { label: 'Alta', value: 'high' },
    { label: 'Media', value: 'medium' },
    { label: 'Baja', value: 'low' },
  ];

  protected onSearchChange(value: string): void {
    this.filterChange.emit({ search: value });
  }

  protected priorityLabel(priority: TaskPriority): string {
    switch (priority) {
      case 'high':
        return 'Alta';
      case 'medium':
        return 'Media';
      case 'low':
        return 'Baja';
    }
  }

  protected prioritySeverity(priority: TaskPriority): 'danger' | 'warn' | 'secondary' {
    switch (priority) {
      case 'high':
        return 'danger';
      case 'medium':
        return 'warn';
      case 'low':
        return 'secondary';
    }
  }

  protected statusLabel(status: TaskStatus): string {
    switch (status) {
      case 'todo':
        return 'Por hacer';
      case 'in_progress':
        return 'En progreso';
      case 'done':
        return 'Completada';
    }
  }

  protected statusSeverity(status: TaskStatus): 'info' | 'warn' | 'success' {
    switch (status) {
      case 'todo':
        return 'info';
      case 'in_progress':
        return 'warn';
      case 'done':
        return 'success';
    }
  }

  protected nextStatus(status: TaskStatus): TaskStatus | null {
    if (status === 'todo') {
      return 'in_progress';
    }
    if (status === 'in_progress') {
      return 'done';
    }
    return null;
  }
}
