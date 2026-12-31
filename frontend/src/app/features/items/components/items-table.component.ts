import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { Item } from '../models/item.model';

@Component({
  selector: 'app-items-table',
  imports: [DatePipe, ButtonModule, TableModule, TagModule],
  template: `
    <section class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div class="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
        <h2 class="text-base font-semibold text-slate-900">Listado de items</h2>
        <p-button
          type="button"
          label="Recargar"
          icon="pi pi-refresh"
          severity="secondary"
          [outlined]="true"
          size="small"
          [loading]="loading()"
          (onClick)="reload.emit()"
        />
      </div>

      <p-table
        [value]="items()"
        [loading]="loading()"
        dataKey="id"
        [tableStyle]="{ 'min-width': '42rem' }"
      >
        <ng-template #header>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Descripción</th>
            <th>Estado</th>
            <th>Actualizado</th>
            <th class="text-right">Acciones</th>
          </tr>
        </ng-template>

        <ng-template #body let-item>
          <tr>
            <td class="font-mono text-xs text-slate-500">#{{ item.id }}</td>
            <td class="font-medium text-slate-900">{{ item.name }}</td>
            <td class="max-w-xs truncate text-slate-600">{{ item.description || '—' }}</td>
            <td>
              <p-tag
                [value]="item.status === 'active' ? 'Activo' : 'Inactivo'"
                [severity]="item.status === 'active' ? 'success' : 'secondary'"
              />
            </td>
            <td class="text-xs text-slate-500">{{ item.updatedAt | date: 'short' }}</td>
            <td class="text-right">
              <div class="inline-flex items-center gap-1">
                <p-button
                  type="button"
                  icon="pi pi-pencil"
                  aria-label="Editar"
                  severity="secondary"
                  [text]="true"
                  size="small"
                  (onClick)="edit.emit(item)"
                />
                <p-button
                  type="button"
                  icon="pi pi-trash"
                  aria-label="Eliminar"
                  severity="danger"
                  [text]="true"
                  size="small"
                  (onClick)="remove.emit(item.id)"
                />
              </div>
            </td>
          </tr>
        </ng-template>

        <ng-template #emptymessage>
          <tr>
            <td colspan="6" class="px-5 py-10 text-center text-sm text-slate-500">
              No hay items registrados todavía. Crea el primero usando el formulario superior.
            </td>
          </tr>
        </ng-template>
      </p-table>
    </section>
  `,
})
export class ItemsTableComponent {
  readonly items = input.required<Item[]>();
  readonly loading = input<boolean>(false);

  readonly edit = output<Item>();
  readonly remove = output<number>();
  readonly reload = output<void>();
}
