import { Component, effect, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { CreateItemPayload, Item, ItemStatus } from '../models/item.model';

type ItemFormGroup = {
  name: FormControl<string>;
  description: FormControl<string>;
  status: FormControl<ItemStatus>;
};

interface StatusOption {
  label: string;
  value: ItemStatus;
}

@Component({
  selector: 'app-item-form',
  imports: [ReactiveFormsModule, ButtonModule, InputTextModule, SelectModule, TextareaModule],
  template: `
    <section class="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-base font-semibold text-slate-900">
          {{ editingItem() ? 'Editar item #' + editingItem()?.id : 'Nuevo item' }}
        </h2>
        @if (editingItem()) {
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
        <div class="grid gap-4 md:grid-cols-3">
          <div class="md:col-span-2">
            <label for="item-name" class="mb-1 block text-xs font-medium text-slate-700">
              Nombre *
            </label>
            <input
              id="item-name"
              pInputText
              type="text"
              formControlName="name"
              placeholder="Ej. Configurar pipeline CI"
              class="w-full"
            />
            @if (
              form.controls.name.invalid && (form.controls.name.touched || form.controls.name.dirty)
            ) {
              <p class="mt-1 text-xs text-rose-600">
                El nombre es obligatorio (máximo 120 caracteres).
              </p>
            }
          </div>

          <div>
            <label for="item-status" class="mb-1 block text-xs font-medium text-slate-700">
              Estado
            </label>
            <p-select
              inputId="item-status"
              formControlName="status"
              [options]="statusOptions"
              optionLabel="label"
              optionValue="value"
              appendTo="body"
              styleClass="w-full"
            />
          </div>
        </div>

        <div>
          <label for="item-description" class="mb-1 block text-xs font-medium text-slate-700">
            Descripción
          </label>
          <textarea
            id="item-description"
            pTextarea
            rows="2"
            formControlName="description"
            placeholder="Detalle opcional (máximo 500 caracteres)"
            class="w-full"
          ></textarea>
          @if (
            form.controls.description.invalid &&
            (form.controls.description.touched || form.controls.description.dirty)
          ) {
            <p class="mt-1 text-xs text-rose-600">
              La descripción no puede superar los 500 caracteres.
            </p>
          }
        </div>

        <div class="flex items-center justify-end gap-2">
          @if (editingItem()) {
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
            [label]="editingItem() ? 'Actualizar' : 'Crear item'"
            [icon]="editingItem() ? 'pi pi-check' : 'pi pi-plus'"
            [loading]="saving()"
            [disabled]="form.invalid || saving()"
          />
        </div>
      </form>
    </section>
  `,
})
export class ItemFormComponent {
  readonly editingItem = input<Item | null>(null);
  readonly saving = input<boolean>(false);

  readonly save = output<CreateItemPayload>();
  readonly cancelEdit = output<void>();

  protected readonly statusOptions: StatusOption[] = [
    { label: 'Activo', value: 'active' },
    { label: 'Inactivo', value: 'inactive' },
  ];

  protected readonly form = new FormGroup<ItemFormGroup>({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(120)],
    }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(500)],
    }),
    status: new FormControl<ItemStatus>('active', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  constructor() {
    effect(() => {
      const item = this.editingItem();
      if (item) {
        this.form.reset({
          name: item.name,
          description: item.description ?? '',
          status: item.status,
        });
      } else {
        this.form.reset({
          name: '',
          description: '',
          status: 'active',
        });
      }
    });
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const name = raw.name.trim();
    if (!name) {
      this.form.controls.name.setErrors({ required: true });
      this.form.controls.name.markAsTouched();
      return;
    }

    const description = raw.description.trim();
    this.save.emit({
      name,
      description: description.length > 0 ? description : null,
      status: raw.status,
    });
  }

  resetForm(): void {
    this.form.reset({ name: '', description: '', status: 'active' });
  }

  protected onCancel(): void {
    this.resetForm();
    this.cancelEdit.emit();
  }
}
