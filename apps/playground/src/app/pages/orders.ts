import { Component, inject, signal } from '@angular/core';
import { GfkButton } from '@gic-forge-kit/ngx/button';
import { GFK_DATA_TABLE, GfkColumn } from '@gic-forge-kit/ngx/data-table';
import { GfkDialogService } from '@gic-forge-kit/ngx/dialog';
import { GfkIcon } from '@gic-forge-kit/ngx';
import { GFK_MENU } from '@gic-forge-kit/ngx/menu';
import { GfkPageHeader } from '@gic-forge-kit/ngx/layout';
import { GfkToastService } from '@gic-forge-kit/ngx/toast';
import { ORDERS, Order, statusIntent } from '../data';

@Component({
  selector: 'app-orders',
  imports: [GFK_DATA_TABLE, GFK_MENU, GfkButton, GfkIcon, GfkPageHeader],
  template: `
    <gfk-page-header title="Orders" subtitle="All orders across regions">
      <button gfkButton variant="outline" intent="neutral" (click)="reload()"><gfk-icon name="refresh" />Reload</button>
      <button gfkButton><gfk-icon name="add" />New order</button>
    </gfk-page-header>

    <gfk-data-table
      title="Recent orders"
      subtitle="Search, sort, filter, select and export"
      [data]="orders()"
      [columns]="columns"
      [loading]="loading()"
      filterable
      exportable
      refreshable
      rowClickable
      selectable="multiple"
      stateKey="playground-orders"
      exportFileName="orders"
      [(selection)]="selected"
      (refresh)="reload()"
      (rowClick)="toast.info('Opened ' + $event.id)"
    >
      <button gfkButton gfkBulkActions size="sm" variant="outline" intent="danger" (click)="cancelSelected()">Cancel orders</button>

      <ng-template gfkCell="customer" [gfkCellOf]="orders()" let-row>
        <div class="gfk-font-medium">{{ row.customer }}</div>
        <div class="gfk-text-muted gfk-text-xs">{{ row.email }}</div>
      </ng-template>

      <ng-template gfkRowActions [gfkRowActionsOf]="orders()" let-row>
        <button gfkButton variant="ghost" intent="neutral" size="sm" iconOnly [attr.aria-label]="'Actions for ' + row.id" [gfkMenuTriggerFor]="menu">
          <gfk-icon name="more_vert" size="sm" />
        </button>
        <ng-template #menu>
          <div gfkMenu>
            <button gfkMenuItem (triggered)="toast.info('Viewing ' + row.id)"><gfk-icon name="visibility" />View</button>
            <button gfkMenuItem (triggered)="toast.success('Invoice sent for ' + row.id)"><gfk-icon name="mail" />Send invoice</button>
            <div gfkMenuSeparator></div>
            <button gfkMenuItem intent="danger" (triggered)="cancel(row)"><gfk-icon name="cancel" />Cancel order</button>
          </div>
        </ng-template>
      </ng-template>
    </gfk-data-table>
  `,
})
export class Orders {
  protected readonly toast = inject(GfkToastService);
  private readonly dialog = inject(GfkDialogService);
  protected readonly orders = signal<Order[]>(ORDERS);
  protected readonly loading = signal(false);
  protected selected: Order[] = [];

  protected readonly columns: GfkColumn<Order>[] = [
    { key: 'id', header: 'Order', sticky: true, mobile: 'subtitle', width: '120px' },
    { key: 'customer', header: 'Customer', mobile: 'title', minWidth: '200px' },
    { key: 'country', header: 'Country', filter: 'select' },
    { key: 'status', header: 'Status', filter: 'select', badge: statusIntent },
    { key: 'items', header: 'Items', type: 'number', align: 'end', filter: 'none', hidden: true },
    { key: 'total', header: 'Total', type: 'currency', currency: 'SGD', align: 'end', filter: 'none' },
    { key: 'placed', header: 'Placed', type: 'datetime', filter: 'none' },
  ];

  protected reload(): void {
    this.loading.set(true);
    setTimeout(() => {
      this.orders.set([...ORDERS]);
      this.loading.set(false);
      this.toast.success('Orders refreshed');
    }, 800);
  }

  protected async cancel(order: Order): Promise<void> {
    const ok = await this.dialog.confirm({ title: `Cancel ${order.id}?`, message: 'The customer will be notified and refunded.', confirmText: 'Cancel order', cancelText: 'Keep order', intent: 'danger' });
    if (ok) {
      this.orders.update((list) => list.map((o) => (o.id === order.id ? { ...o, status: 'Cancelled' } : o)));
      this.toast.show({ message: `${order.id} cancelled`, intent: 'success', action: { label: 'Undo', run: () => this.orders.update((l) => l.map((o) => (o.id === order.id ? order : o))) } });
    }
  }

  protected async cancelSelected(): Promise<void> {
    const n = this.selected.length;
    if (await this.dialog.confirm({ title: `Cancel ${n} orders?`, confirmText: `Cancel ${n} orders`, intent: 'danger' })) {
      const ids = new Set(this.selected.map((o) => o.id));
      this.orders.update((list) => list.map((o) => (ids.has(o.id) ? { ...o, status: 'Cancelled' } : o)));
      this.selected = [];
      this.toast.success(`${n} orders cancelled`);
    }
  }
}
