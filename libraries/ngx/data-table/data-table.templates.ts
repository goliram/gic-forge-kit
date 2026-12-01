import { Directive, TemplateRef, inject, input } from '@angular/core';
import type { GfkColumn } from './data-table.types';

export interface GfkCellContext<T> {
  $implicit: T;
  value: unknown;
  column: GfkColumn<T>;
  index: number;
}

export interface GfkRowContext<T> {
  $implicit: T;
  index: number;
  selected: boolean;
}

/** Custom cell content for one column. @example <ng-template gfkCell="status" let-row let-value="value">…</ng-template> */
@Directive({ selector: 'ng-template[gfkCell]' })
export class GfkCellDef<T = any> {
  readonly key = input.required<string>({ alias: 'gfkCell' });
  /** Type helper: `[gfkCellOf]="rows"` gives typed `let-row`. */
  readonly of = input<readonly T[]>(undefined as never, { alias: 'gfkCellOf' });
  readonly template = inject<TemplateRef<GfkCellContext<T>>>(TemplateRef);
  static ngTemplateContextGuard<T>(_dir: GfkCellDef<T>, ctx: unknown): ctx is GfkCellContext<T> {
    return true;
  }
}

/** Custom header content for one column. */
@Directive({ selector: 'ng-template[gfkHeaderCell]' })
export class GfkHeaderCellDef {
  readonly key = input.required<string>({ alias: 'gfkHeaderCell' });
  readonly template = inject<TemplateRef<{ $implicit: GfkColumn<unknown> }>>(TemplateRef);
}

/** Per-row actions (last column on desktop, card footer on mobile). */
@Directive({ selector: 'ng-template[gfkRowActions]' })
export class GfkRowActionsDef<T = any> {
  readonly of = input<readonly T[]>(undefined as never, { alias: 'gfkRowActionsOf' });
  readonly template = inject<TemplateRef<GfkRowContext<T>>>(TemplateRef);
  static ngTemplateContextGuard<T>(_dir: GfkRowActionsDef<T>, ctx: unknown): ctx is GfkRowContext<T> {
    return true;
  }
}

/** Replaces the whole mobile card for a row. */
@Directive({ selector: 'ng-template[gfkCard]' })
export class GfkCardDef<T = any> {
  readonly of = input<readonly T[]>(undefined as never, { alias: 'gfkCardOf' });
  readonly template = inject<TemplateRef<GfkRowContext<T>>>(TemplateRef);
  static ngTemplateContextGuard<T>(_dir: GfkCardDef<T>, ctx: unknown): ctx is GfkRowContext<T> {
    return true;
  }
}

/** Replaces the empty / no-results state. Context: `let-searching="searching"`. */
@Directive({ selector: 'ng-template[gfkEmpty]' })
export class GfkEmptyDef {
  readonly template = inject<TemplateRef<{ searching: boolean }>>(TemplateRef);
}

/** Buttons shown in the toolbar next to the search box. */
@Directive({ selector: '[gfkTableActions]' })
export class GfkTableActions {}

/** Buttons shown in the selection bar when rows are selected. */
@Directive({ selector: '[gfkBulkActions]' })
export class GfkBulkActions {}
