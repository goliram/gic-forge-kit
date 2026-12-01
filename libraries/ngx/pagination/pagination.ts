import {
  ChangeDetectionStrategy,
  Component,
  InjectionToken,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  output,
} from '@angular/core';
import { GfkIcon } from '@gic-forge-kit/ngx';
import { formatNumber } from '@gic-forge-kit/js-utils/format';

export interface GfkPageEvent {
  pageIndex: number;
  pageSize: number;
  length: number;
}

export interface GfkPaginationLabels {
  navigation: string;
  rowsPerPage: string;
  first: string;
  previous: string;
  next: string;
  last: string;
  page: (n: number) => string;
  range: (start: number, end: number, total: number) => string;
}

export const GFK_PAGINATION_LABELS = new InjectionToken<GfkPaginationLabels>('GFK_PAGINATION_LABELS', {
  providedIn: 'root',
  factory: () => ({
    navigation: 'Pagination',
    rowsPerPage: 'Rows per page',
    first: 'First page',
    previous: 'Previous page',
    next: 'Next page',
    last: 'Last page',
    page: (n) => `Page ${n}`,
    range: (s, e, t) => (t === 0 ? '0 results' : `${formatNumber(s)}–${formatNumber(e)} of ${formatNumber(t)}`),
  }),
});

/**
 * Page navigation: summary on the left, page size + page buttons on the right.
 * On mobile only the current page and arrows are shown.
 * @example <gfk-pagination [length]="240" [(pageIndex)]="page" [(pageSize)]="size" />
 */
@Component({
  selector: 'gfk-pagination',
  imports: [GfkIcon],
  template: `
    @if (showSummary()) {
      <span class="gfk-pagination__summary" aria-live="polite">{{ l.range(start(), end(), length()) }}</span>
    }
    <div class="gfk-data-table__footer-end">
      @if (showPageSize() && pageSizeOptions().length > 1) {
        <label class="gfk-data-table__page-size">
          <span>{{ l.rowsPerPage }}</span>
          <span class="gfk-select">
            <select class="gfk-input gfk-input--sm" [value]="pageSize()" (change)="changeSize($event)">
              @for (o of pageSizeOptions(); track o) {
                <option [value]="o" [selected]="o === pageSize()">{{ o }}</option>
              }
            </select>
          </span>
        </label>
      }
      <nav class="gfk-pagination__pages" [attr.aria-label]="l.navigation">
        @if (showFirstLast()) {
          <button type="button" class="gfk-pagination__page" [disabled]="pageIndex() === 0" [attr.aria-label]="l.first" (click)="go(0)">
            <gfk-icon name="gfk:first-page" size="sm" />
          </button>
        }
        <button type="button" class="gfk-pagination__page" [disabled]="pageIndex() === 0" [attr.aria-label]="l.previous" (click)="go(pageIndex() - 1)">
          <gfk-icon name="gfk:chevron-left" size="sm" />
        </button>
        @for (p of pages(); track $index) {
          @if (p === -1) {
            <span class="gfk-pagination__ellipsis" aria-hidden="true">…</span>
          } @else {
            <button
              type="button"
              class="gfk-pagination__page gfk-pagination__page--number"
              [attr.aria-current]="p === pageIndex() ? 'page' : null"
              [attr.aria-label]="l.page(p + 1)"
              (click)="go(p)"
            >
              {{ p + 1 }}
            </button>
          }
        }
        <button type="button" class="gfk-pagination__page" [disabled]="pageIndex() >= pageCount() - 1" [attr.aria-label]="l.next" (click)="go(pageIndex() + 1)">
          <gfk-icon name="gfk:chevron-right" size="sm" />
        </button>
        @if (showFirstLast()) {
          <button type="button" class="gfk-pagination__page" [disabled]="pageIndex() >= pageCount() - 1" [attr.aria-label]="l.last" (click)="go(pageCount() - 1)">
            <gfk-icon name="gfk:last-page" size="sm" />
          </button>
        }
      </nav>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'gfk-pagination' },
})
export class GfkPagination {
  protected readonly defaults = inject(GFK_PAGINATION_LABELS);
  readonly length = input.required({ transform: numberAttribute });
  readonly pageIndex = model(0);
  readonly pageSize = model(10);
  readonly pageSizeOptions = input<number[]>([10, 25, 50, 100]);
  readonly showPageSize = input(true, { transform: booleanAttribute });
  readonly showSummary = input(true, { transform: booleanAttribute });
  readonly showFirstLast = input(true, { transform: booleanAttribute });
  /** Max numbered buttons shown (odd numbers look best). */
  readonly maxPages = input(5, { transform: numberAttribute });
  readonly labels = input<Partial<GfkPaginationLabels>>({});
  readonly page = output<GfkPageEvent>();

  protected get l(): GfkPaginationLabels {
    return { ...this.defaults, ...this.labels() };
  }

  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.length() / Math.max(1, this.pageSize()))));
  protected readonly start = computed(() => (this.length() === 0 ? 0 : this.pageIndex() * this.pageSize() + 1));
  protected readonly end = computed(() => Math.min(this.length(), (this.pageIndex() + 1) * this.pageSize()));

  /** Page indexes to render; -1 = ellipsis. */
  protected readonly pages = computed(() => {
    const count = this.pageCount();
    const current = Math.min(this.pageIndex(), count - 1);
    const max = Math.max(3, this.maxPages());
    if (count <= max + 2) return Array.from({ length: count }, (_, i) => i);
    const half = Math.floor((max - 2) / 2);
    let from = Math.max(1, current - half);
    let to = Math.min(count - 2, current + half);
    if (current - half < 1) to = Math.min(count - 2, to + (1 - (current - half)));
    if (current + half > count - 2) from = Math.max(1, from - (current + half - (count - 2)));
    const out: number[] = [0];
    if (from > 1) out.push(-1);
    for (let i = from; i <= to; i++) out.push(i);
    if (to < count - 2) out.push(-1);
    out.push(count - 1);
    return out;
  });

  go(index: number): void {
    const next = Math.min(Math.max(0, index), this.pageCount() - 1);
    if (next === this.pageIndex()) return;
    this.pageIndex.set(next);
    this.emit();
  }

  protected changeSize(event: Event): void {
    const size = Number((event.target as HTMLSelectElement).value);
    const firstItem = this.pageIndex() * this.pageSize();
    this.pageSize.set(size);
    this.pageIndex.set(Math.floor(firstItem / size));
    this.emit();
  }

  private emit(): void {
    this.page.emit({ pageIndex: this.pageIndex(), pageSize: this.pageSize(), length: this.length() });
  }
}
