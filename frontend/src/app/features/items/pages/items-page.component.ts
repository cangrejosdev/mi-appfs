import { Component, inject, OnInit, viewChild } from '@angular/core';
import { MessageModule } from 'primeng/message';
import { HealthBadgeComponent } from '../components/health-badge.component';
import { ItemFormComponent } from '../components/item-form.component';
import { ItemsTableComponent } from '../components/items-table.component';
import { CreateItemPayload } from '../models/item.model';
import { ItemsStore } from '../services/items.store';

@Component({
  selector: 'app-items-page',
  imports: [MessageModule, HealthBadgeComponent, ItemFormComponent, ItemsTableComponent],
  template: `
    <main class="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <header class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Software Factory — Módulo de Referencia
          </p>
          <h1 class="mt-1 text-2xl font-bold tracking-tight text-slate-900">Gestión de Items</h1>
        </div>

        <div class="flex items-center gap-3 text-xs">
          <a
            href="/api/docs"
            target="_blank"
            rel="noopener"
            class="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 font-medium text-slate-700 shadow-xs transition hover:bg-slate-50"
          >
            <i class="pi pi-book text-xs"></i>
            API Docs
          </a>
          <div class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-center shadow-xs">
            <span class="block text-slate-500">Total</span>
            <span class="text-base font-semibold text-slate-900">{{ store.totalCount() }}</span>
          </div>
          <div class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-center shadow-xs">
            <span class="block text-slate-500">Activos</span>
            <span class="text-base font-semibold text-emerald-700">{{ store.activeCount() }}</span>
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

      <app-item-form
        [editingItem]="store.editingItem()"
        [saving]="store.saving()"
        (save)="onSave($event)"
        (cancelEdit)="store.cancelEdit()"
      />

      <app-items-table
        [items]="store.items()"
        [loading]="store.loading()"
        (edit)="store.selectForEdit($event)"
        (remove)="store.deleteItem($event)"
        (reload)="store.loadItems()"
      />
    </main>
  `,
})
export class ItemsPageComponent implements OnInit {
  protected readonly store = inject(ItemsStore);
  private readonly formComponent = viewChild(ItemFormComponent);

  ngOnInit(): void {
    void this.store.checkHealth();
    void this.store.loadItems();
  }

  protected async onSave(payload: CreateItemPayload): Promise<void> {
    const wasEditing = this.store.editingItem() !== null;
    const saved = await this.store.saveItem(payload);
    if (saved && !wasEditing) {
      this.formComponent()?.resetForm();
    }
  }
}
