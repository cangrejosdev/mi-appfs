import { Component, effect, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { CreateTaskPayload, Task, TaskPriority, TaskStatus } from '../models/task.model';

type TaskFormGroup = {
  title: FormControl<string>;
  description: FormControl<string>;
  priority: FormControl<TaskPriority>;
  status: FormControl<TaskStatus>;
  dueDate: FormControl<string>;
};

interface Option<T> {
  label: string;
  value: T;
}

@Component({
  selector: 'app-task-form',
  imports: [ReactiveFormsModule, ButtonModule, InputTextModule, SelectModule, TextareaModule],
  template: `
    <section class="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-base font-semibold text-slate-900">
          {{ editingTask() ? 'Editar tarea #' + editingTask()?.id : 'Nueva tarea' }}
        </h2>
        @if (editingTask()) {
          <p-button
            type="button"
            label="Cancelar edición"
            [text]="true"
            size="small"
            severity="secondary"
            (onClick)="onCancel()"
          />
        }
      </div>

      <form class="space-y-4" [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="grid gap-4 md:grid-cols-4">
          <div class="md:col-span-2">
            <label for="task-title" class="mb-1 block text-xs font-medium text-slate-700">
              Título *
            </label>
            <input
              id="task-title"
              pInputText
              type="text"
              formControlName="title"
              placeholder="Ej. Configurar despliegue en staging"
              class="w-full"
            />
            @if (
              form.controls.title.invalid &&
              (form.controls.title.touched || form.controls.title.dirty)
            ) {
              <p class="mt-1 text-xs text-rose-600">
                El título es obligatorio (máximo 150 caracteres).
              </p>
            }
          </div>

          <div>
            <label for="task-priority" class="mb-1 block text-xs font-medium text-slate-700">
              Prioridad
            </label>
            <p-select
              inputId="task-priority"
              formControlName="priority"
              [options]="priorityOptions"
              optionLabel="label"
              optionValue="value"
              appendTo="body"
              styleClass="w-full"
            />
          </div>

          <div>
            <label for="task-status" class="mb-1 block text-xs font-medium text-slate-700">
              Estado
            </label>
            <p-select
              inputId="task-status"
              formControlName="status"
              [options]="statusOptions"
              optionLabel="label"
              optionValue="value"
              appendTo="body"
              styleClass="w-full"
            />
          </div>
        </div>

        <div class="grid gap-4 md:grid-cols-4">
          <div class="md:col-span-3">
            <label for="task-description" class="mb-1 block text-xs font-medium text-slate-700">
              Descripción
            </label>
            <textarea
              id="task-description"
              pTextarea
              rows="2"
              formControlName="description"
              placeholder="Detalle opcional (máximo 1000 caracteres)"
              class="w-full"
            ></textarea>
            @if (
              form.controls.description.invalid &&
              (form.controls.description.touched || form.controls.description.dirty)
            ) {
              <p class="mt-1 text-xs text-rose-600">
                La descripción no puede superar los 1000 caracteres.
              </p>
            }
          </div>

          <div>
            <label for="task-due-date" class="mb-1 block text-xs font-medium text-slate-700">
              Fecha límite
            </label>
            <input
              id="task-due-date"
              pInputText
              type="date"
              formControlName="dueDate"
              class="w-full"
            />
          </div>
        </div>

        <div class="flex items-center justify-end gap-2">
          @if (editingTask()) {
            <p-button
              type="button"
              label="Cancelar"
              severity="secondary"
              [outlined]="true"
              (onClick)="onCancel()"
            />
          }
          <p-button
            type="submit"
            [label]="editingTask() ? 'Actualizar' : 'Crear tarea'"
            [icon]="editingTask() ? 'pi pi-check' : 'pi pi-plus'"
            [loading]="saving()"
            [disabled]="form.invalid || saving()"
          />
        </div>
      </form>
    </section>
  `,
})
export class TaskFormComponent {
  readonly editingTask = input<Task | null>(null);
  readonly saving = input<boolean>(false);

  readonly save = output<CreateTaskPayload>();
  readonly cancelEdit = output<void>();

  protected readonly priorityOptions: Option<TaskPriority>[] = [
    { label: 'Alta', value: 'high' },
    { label: 'Media', value: 'medium' },
    { label: 'Baja', value: 'low' },
  ];

  protected readonly statusOptions: Option<TaskStatus>[] = [
    { label: 'Por hacer', value: 'todo' },
    { label: 'En progreso', value: 'in_progress' },
    { label: 'Completada', value: 'done' },
  ];

  protected readonly form = new FormGroup<TaskFormGroup>({
    title: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(150)],
    }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(1000)],
    }),
    priority: new FormControl<TaskPriority>('medium', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    status: new FormControl<TaskStatus>('todo', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    dueDate: new FormControl('', {
      nonNullable: true,
    }),
  });

  constructor() {
    effect(() => {
      const task = this.editingTask();
      if (task) {
        this.form.reset({
          title: task.title,
          description: task.description ?? '',
          priority: task.priority,
          status: task.status,
          dueDate: task.dueDate ?? '',
        });
      } else {
        this.resetForm();
      }
    });
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const title = raw.title.trim();
    if (!title) {
      this.form.controls.title.setErrors({ required: true });
      this.form.controls.title.markAsTouched();
      return;
    }

    const description = raw.description.trim();
    const dueDate = raw.dueDate.trim();
    this.save.emit({
      title,
      description: description.length > 0 ? description : null,
      priority: raw.priority,
      status: raw.status,
      dueDate: dueDate.length > 0 ? dueDate : null,
    });
  }

  resetForm(): void {
    this.form.reset({
      title: '',
      description: '',
      priority: 'medium',
      status: 'todo',
      dueDate: '',
    });
  }

  protected onCancel(): void {
    this.resetForm();
    this.cancelEdit.emit();
  }
}
