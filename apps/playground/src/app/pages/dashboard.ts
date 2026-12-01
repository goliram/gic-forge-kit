import { Component, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GfkIcon } from '@gic-forge-kit/ngx';
import { GfkAlert } from '@gic-forge-kit/ngx/alert';
import { GfkBadge } from '@gic-forge-kit/ngx/badge';
import { GfkButton } from '@gic-forge-kit/ngx/button';
import { GFK_CARD } from '@gic-forge-kit/ngx/card';
import { GfkPageHeader } from '@gic-forge-kit/ngx/layout';
import { GfkProgress } from '@gic-forge-kit/ngx/progress';
import { formatCurrency, formatNumber } from '@gic-forge-kit/js-utils/format';
import { ORDERS } from '../data';

@Component({
  selector: 'app-dashboard',
  imports: [GFK_CARD, GfkBadge, GfkButton, GfkIcon, GfkPageHeader, GfkProgress, GfkAlert, RouterLink],
  template: `
    <gfk-page-header title="Dashboard" subtitle="Good morning, Ada">
      <a gfkButton routerLink="/orders">View orders</a>
    </gfk-page-header>
    <gfk-alert intent="info" title="Scheduled maintenance" dismissible class="gfk-mb-6">Payments will be unavailable on Sunday 02:00–03:00 SGT.</gfk-alert>
    <div class="gfk-grid gfk-grid-auto gfk-gap-4 gfk-mb-6">
      @for (k of kpis(); track k.label) {
        <gfk-card>
          <gfk-card-body>
            <div class="gfk-flex gfk-items-center gfk-justify-between">
              <span class="gfk-text-muted gfk-text-sm">{{ k.label }}</span>
              <gfk-icon [name]="k.icon" class="gfk-text-muted" />
            </div>
            <div class="gfk-text-3xl gfk-font-semibold gfk-mt-2 gfk-tabular-nums">{{ k.value }}</div>
            <gfk-badge [intent]="k.trend > 0 ? 'success' : 'danger'" class="gfk-mt-2">{{ k.trend > 0 ? '+' : '' }}{{ k.trend }}% vs last month</gfk-badge>
          </gfk-card-body>
        </gfk-card>
      }
    </div>
    <gfk-card>
      <gfk-card-header title="Fulfilment" subtitle="This week" />
      <gfk-card-body class="gfk-flex gfk-flex-col gfk-gap-4">
        @for (p of progress; track p.label) {
          <div>
            <div class="gfk-flex gfk-justify-between gfk-text-sm gfk-mb-1"><span>{{ p.label }}</span><span class="gfk-text-muted">{{ p.value }}%</span></div>
            <gfk-progress [value]="p.value" [intent]="p.intent" [label]="p.label" />
          </div>
        }
      </gfk-card-body>
    </gfk-card>
  `,
})
export class Dashboard {
  protected readonly kpis = computed(() => {
    const revenue = ORDERS.filter((o) => o.status !== 'Cancelled' && o.status !== 'Refunded').reduce((s, o) => s + o.total, 0);
    return [
      { label: 'Revenue', value: formatCurrency(revenue, 'SGD', { maximumFractionDigits: 0 }), icon: 'payments', trend: 12.4 },
      { label: 'Orders', value: formatNumber(ORDERS.length), icon: 'receipt_long', trend: 4.1 },
      { label: 'Pending', value: formatNumber(ORDERS.filter((o) => o.status === 'Pending').length), icon: 'schedule', trend: -2.3 },
      { label: 'Customers', value: formatNumber(new Set(ORDERS.map((o) => o.customer)).size), icon: 'group', trend: 8 },
    ];
  });
  protected readonly progress = [
    { label: 'Picked', value: 82, intent: 'primary' as const },
    { label: 'Packed', value: 64, intent: 'info' as const },
    { label: 'Shipped', value: 41, intent: 'success' as const },
  ];
}
