import { Component, inject, OnInit, viewChild } from '@angular/core';
import { MessageModule } from 'primeng/message';
import { HealthBadgeComponent } from '../../items/components/health-badge.component';
import { TaskFormComponent } from '../components/task-form.component';
import { TasksTableComponent } from '../components/tasks-table.component';
import { CreateTaskPayload } from '../models/task.model';
import { TasksStore } from '../services/tasks.store';

@Component({
  selector: 'app-tasks-page',
  imports: [MessageModule, HealthBadgeComponent, TaskFormComponent, TasksTableComponent],
  template: `
    <main class="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <header class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Mi App FS — Módulo Principal
          </p>
          <h1 class="mt-1 text-2xl font-bold tracking-tight text-slate-900">Gestión de Tareas</h1>
        </div>

        <div class="grid grid-cols-4 gap-2 text-xs">
          <div class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-center shadow-xs">
            <span class="block text-slate-500">Total</span>
            <span class="text-base font-semibold text-slate-900">{{ store.totalCount() }}</span>
          </div>
          <div class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-center shadow-xs">
            <span class="block text-slate-500">Por hacer</span>
            <span class="text-base font-semibold text-sky-700">{{ store.todoCount() }}</span>
          </div>
          <div class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-center shadow-xs">
            <span class="block text-slate-500">En progreso</span>
            <span class="text-base font-semibold text-amber-700">{{
              store.inProgressCount()
            }}</span>
          </div>
          <div class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-center shadow-xs">
            <span class="block text-slate-500">Completadas</span>
            <span class="text-base font-semibold text-emerald-700">{{ store.doneCount() }}</span>
          </div>
        </div>
      </header>

      <app-health-badge
        [health]="store.health()"
        [checking]="store.checkingHealth()"
        (refresh)="store.checkHealth()"
      />

      @if (store.error(); as errorMessage) {
        <p-message severity="error" [closable]="true" (onClose)="store.clearError()">
          {{ errorMessage }}
        </p-message>
      }

      <app-task-form
        [editingTask]="store.editingTask()"
        [saving]="store.saving()"
        (save)="onSave($event)"
        (cancelEdit)="store.cancelEdit()"
      />

      <app-tasks-table
        [tasks]="store.tasks()"
        [loading]="store.loading()"
        [statusFilter]="store.statusFilter()"
        [priorityFilter]="store.priorityFilter()"
        [searchFilter]="store.searchFilter()"
        [hasActiveFilters]="store.hasActiveFilters()"
        (edit)="store.selectForEdit($event)"
        (remove)="store.deleteTask($event)"
        (statusChange)="store.updateTaskStatus($event.task, $event.status)"
        (filterChange)="store.setFilters($event)"
        (clearFilters)="store.clearFilters()"
        (reload)="store.loadTasks()"
      />
    </main>
  `,
})
export class TasksPageComponent implements OnInit {
  protected readonly store = inject(TasksStore);
  private readonly formComponent = viewChild(TaskFormComponent);

  ngOnInit(): void {
    void this.store.checkHealth();
    void this.store.loadTasks();
  }

  protected async onSave(payload: CreateTaskPayload): Promise<void> {
    const wasEditing = this.store.editingTask() !== null;
    const saved = await this.store.saveTask(payload);
    if (saved && !wasEditing) {
      this.formComponent()?.resetForm();
    }
  }
}
