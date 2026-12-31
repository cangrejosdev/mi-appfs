import { DatePipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { HealthStatus } from '../../../core/models/api-response.model';

@Component({
  selector: 'app-health-badge',
  imports: [DatePipe, ButtonModule, TagModule],
  template: `
    <div
      class="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm shadow-xs"
    >
      <p-tag [value]="statusLabel()" [severity]="tagSeverity()" [icon]="tagIcon()" />

      @if (health(); as current) {
        <span class="text-xs text-slate-600">
          BD: <strong class="text-slate-900">{{ current.database }}</strong>
        </span>
        <span class="text-xs text-slate-500">
          {{ current.timestamp | date: 'HH:mm:ss' }}
        </span>
        @if (current.message) {
          <span class="text-xs text-amber-700">— {{ current.message }}</span>
        }
      }

      <div class="ml-auto">
        <p-button
          type="button"
          label="Reintentar"
          icon="pi pi-refresh"
          severity="secondary"
          [outlined]="true"
          size="small"
          [loading]="checking()"
          (onClick)="refresh.emit()"
        />
      </div>
    </div>
  `,
})
export class HealthBadgeComponent {
  readonly health = input<HealthStatus | null>(null);
  readonly checking = input<boolean>(false);
  readonly refresh = output<void>();

  protected readonly statusLabel = computed(() => {
    const current = this.health();
    if (!current) {
      return this.checking() ? 'Comprobando API...' : 'Estado desconocido';
    }
    switch (current.status) {
      case 'ok':
        return 'API operativa';
      case 'degraded':
        return 'API degradada';
      case 'offline':
        return 'API sin conexión';
    }
  });

  protected readonly tagSeverity = computed<'success' | 'warn' | 'danger' | 'secondary'>(() => {
    const status = this.health()?.status;
    if (status === 'ok') {
      return 'success';
    }
    if (status === 'degraded') {
      return 'warn';
    }
    if (status === 'offline') {
      return 'danger';
    }
    return 'secondary';
  });

  protected readonly tagIcon = computed(() => {
    const status = this.health()?.status;
    if (status === 'ok') {
      return 'pi pi-check-circle';
    }
    if (status === 'degraded') {
      return 'pi pi-exclamation-triangle';
    }
    if (status === 'offline') {
      return 'pi pi-times-circle';
    }
    return 'pi pi-spin pi-spinner';
  });
}
