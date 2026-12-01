import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  InjectionToken,
  Provider,
  TemplateRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChild,
  contentChildren,
  effect,
  inject,
  input,
  linkedSignal,
  model,
  numberAttribute,
  output,
  signal,
  untracked,
} from '@angular/core';
import { GfkBreakpoints, GfkIcon } from '@gic-forge-kit/ngx';
import { GfkMenu, GfkMenuItemCheckbox, GfkMenuTrigger } from '@gic-forge-kit/ngx/menu';
import { GfkPagination, GfkPageEvent } from '@gic-forge-kit/ngx/pagination';
import { GfkTooltip } from '@gic-forge-kit/ngx/tooltip';
import { announce } from '@gic-forge-kit/js-utils/a11y';
import { debounce } from '@gic-forge-kit/js-utils/events';
import { createStorage } from '@gic-forge-kit/js-utils/storage';
import {
  cellText,
  cellValue,
  distinctOptions,
  filterRows,
  nextSort,
  pageRows,
  searchRows,
  sortRows,
  toCsv,
} from './data-table.engine';
import {
  GfkBulkActions,
  GfkCardDef,
  GfkCellContext,
  GfkCellDef,
  GfkEmptyDef,
  GfkHeaderCellDef,
  GfkRowActionsDef,
  GfkTableActions,
} from './data-table.templates';
import type {
  GfkColumn,
  GfkColumnFilters,
  GfkDataTableLabels,
  GfkSelectionMode,
  GfkSort,
  GfkTableQuery,
} from './data-table.types';

export interface GfkDataTableDefaults {
  searchable: boolean;
  searchDebounce: number;
  sortable: boolean;
  filterable: boolean;
  paginated: boolean;
  pageSize: number;
  pageSizeOptions: number[];
  columnToggle: boolean;
  exportable: boolean;
  striped: boolean;
  density: 'comfortable' | 'compact';
  mobileView: 'cards' | 'table';
  labels: GfkDataTableLabels;
}

const DATA_TABLE_DEFAULTS: GfkDataTableDefaults = {
    searchable: true,
    searchDebounce: 250,
    sortable: true,
    filterable: false,
    paginated: true,
    pageSize: 10,
    pageSizeOptions: [10, 25, 50, 100],
    columnToggle: true,
    exportable: false,
    striped: false,
    density: 'comfortable',
    mobileView: 'cards',
    labels: {
      search: 'Search',
      columns: 'Columns',
      export: 'Export CSV',
      refresh: 'Refresh',
      selectAll: 'Select all rows on this page',
      selectRow: 'Select row',
      selected: (n) => `${n} selected`,
      clearSelection: 'Clear selection',
      actions: 'Actions',
      emptyTitle: 'No data yet',
      emptyDescription: 'When there is data it will appear here.',
      noResultsTitle: 'No matching results',
      noResultsDescription: 'Try a different search or clear the filters.',
      clearSearch: 'Clear search and filters',
      results: (n) => `${n} ${n === 1 ? 'result' : 'results'}`,
      filterPlaceholder: 'Filter',
      filterAll: 'All',
      yes: 'Yes',
      no: 'No',
      loading: 'Loading',
    },
};

export const GFK_DATA_TABLE_DEFAULTS = new InjectionToken<GfkDataTableDefaults>('GFK_DATA_TABLE_DEFAULTS', {
  providedIn: 'root',
  factory: () => DATA_TABLE_DEFAULTS,
});

/** App- or feature-wide table defaults. @example providers: [provideGfkDataTableDefaults({ pageSize: 25, exportable: true })] */
export function provideGfkDataTableDefaults(defaults: Partial<Omit<GfkDataTableDefaults, 'labels'>> & { labels?: Partial<GfkDataTableLabels> }): Provider {
  return {
    provide: GFK_DATA_TABLE_DEFAULTS,
    useFactory: () => {
      const parent = inject(GFK_DATA_TABLE_DEFAULTS, { skipSelf: true, optional: true }) ?? DATA_TABLE_DEFAULTS;
      return { ...parent, ...defaults, labels: { ...parent.labels, ...defaults.labels } };
    },
  };
}

interface PersistedState {
  pageSize?: number;
  sort?: GfkSort | null;
  hidden?: string[];
}

/**
 * Data table with global search (top right), sorting, column filters, pagination (bottom right),
 * selection, column visibility, CSV export, loading/empty states and a card layout on mobile.
 * Client-side by default; set `serverSide` and listen to `(query)` to load pages from an API.
 *
 * @example
 * <gfk-data-table title="Orders" [data]="orders()" [columns]="columns" filterable exportable selectable="multiple">
 *   <button gfkButton gfkTableActions>New order</button>
 *   <ng-template gfkCell="status" let-row><gfk-badge [intent]="…">{{ row.status }}</gfk-badge></ng-template>
 *   <ng-template gfkRowActions let-row>…</ng-template>
 * </gfk-data-table>
 */
@Component({
  selector: 'gfk-data-table',
  imports: [NgTemplateOutlet, GfkIcon, GfkPagination, GfkMenu, GfkMenuTrigger, GfkMenuItemCheckbox, GfkTooltip],
  templateUrl: './data-table.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'gfk-data-table',
    '[class.gfk-data-table--cards]': 'cardView()',
    '[attr.aria-busy]': 'loading() || null',
  },
})
export class GfkDataTable<T = any> {
  private readonly defaults = inject(GFK_DATA_TABLE_DEFAULTS);
  private readonly breakpoints = inject(GfkBreakpoints);
  private readonly destroyRef = inject(DestroyRef);

  // ---- data ----
  readonly data = input<readonly T[]>([]);
  readonly columns = input.required<readonly GfkColumn<T>[]>();
  /** Row identity: property name or function. Default `id` (falls back to the row object). */
  readonly trackBy = input<string | ((row: T) => unknown)>('id');

  // ---- header ----
  readonly title = input<string>();
  readonly subtitle = input<string>();
  /** Accessible table caption when there is no visible title. */
  readonly caption = input<string>();

  // ---- features (defaults from provideGfkDataTableDefaults) ----
  readonly searchable = input(this.defaults.searchable, { transform: booleanAttribute });
  readonly searchPlaceholder = input<string>();
  readonly searchDebounce = input(this.defaults.searchDebounce, { transform: numberAttribute });
  readonly sortable = input(this.defaults.sortable, { transform: booleanAttribute });
  readonly filterable = input(this.defaults.filterable, { transform: booleanAttribute });
  readonly paginated = input(this.defaults.paginated, { transform: booleanAttribute });
  readonly pageSizeOptions = input<number[]>(this.defaults.pageSizeOptions);
  readonly columnToggle = input(this.defaults.columnToggle, { transform: booleanAttribute });
  readonly exportable = input(this.defaults.exportable, { transform: booleanAttribute });
  readonly exportFileName = input('export');
  readonly refreshable = input(false, { transform: booleanAttribute });
  readonly selectable = input<GfkSelectionMode>('none');
  readonly rowClickable = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly striped = input(this.defaults.striped, { transform: booleanAttribute });
  readonly density = input<'comfortable' | 'compact'>(this.defaults.density);
  /** Max height of the scroll area, e.g. `480px`. Header stays sticky. */
  readonly maxHeight = input<string>();
  /** `cards` (default) turns rows into cards below the mobile breakpoint; `table` keeps a scrollable table. */
  readonly mobileView = input<'cards' | 'table'>(this.defaults.mobileView);
  /** Override the app-wide mobile breakpoint (px) for this table. */
  readonly mobileBreakpoint = input<number | undefined, unknown>(undefined, { transform: (v: unknown) => (v == null ? undefined : numberAttribute(v)) });
  /** Remember page size, sort and hidden columns in localStorage under this key. */
  readonly stateKey = input<string>();
  readonly labels = input<Partial<GfkDataTableLabels>>({});

  // ---- server-side mode ----
  readonly serverSide = input(false, { transform: booleanAttribute });
  /** Total rows on the server (server-side mode). */
  readonly total = input<number | undefined, unknown>(undefined, { transform: (v: unknown) => (v == null ? undefined : numberAttribute(v)) });

  // ---- two-way state ----
  readonly search = model('');
  readonly sort = model<GfkSort | null>(null);
  readonly filters = model<GfkColumnFilters>({});
  readonly pageIndex = model(0);
  readonly pageSize = model(this.defaults.pageSize);
  readonly selection = model<T[]>([]);

  // ---- events ----
  readonly rowClick = output<T>();
  readonly refresh = output<void>();
  /** Emits whenever search, sort, filters or paging change (use it in server-side mode). */
  readonly query = output<GfkTableQuery>();

  // ---- templates ----
  protected readonly cellDefs = contentChildren(GfkCellDef);
  protected readonly headerDefs = contentChildren(GfkHeaderCellDef);
  protected readonly rowActionsDef = contentChild(GfkRowActionsDef);
  protected readonly cardDef = contentChild(GfkCardDef);
  protected readonly emptyDef = contentChild(GfkEmptyDef);
  protected readonly tableActions = contentChild(GfkTableActions);
  protected readonly bulkActions = contentChild(GfkBulkActions);

  protected readonly l = computed<GfkDataTableLabels>(() => ({ ...this.defaults.labels, ...this.labels() }));
  protected readonly searchText = linkedSignal(() => this.search());
  private readonly hidden = signal<Set<string>>(new Set());
  private readonly store = createStorage('gfk:table');
  private searchTimer?: ReturnType<typeof setTimeout>;

  protected readonly cellTemplates = computed(() => new Map(this.cellDefs().map((d) => [d.key(), d.template] as const)));
  protected readonly headerTemplates = computed(() => new Map(this.headerDefs().map((d) => [d.key(), d.template] as const)));
  protected readonly visibleColumns = computed(() => this.columns().filter((c) => !this.hidden().has(c.key)));
  protected readonly hideableColumns = computed(() => this.columns().filter((c) => c.hideable !== false));

  private readonly isMobile = computed(() => {
    const bp = this.mobileBreakpoint();
    return bp ? this.breakpoints.below(bp)() : this.breakpoints.isMobile();
  });
  protected readonly cardView = computed(() => this.mobileView() === 'cards' && this.isMobile());

  // ---- pipeline ----
  protected readonly processed = computed(() => {
    const rows = this.data();
    if (this.serverSide()) return rows as T[];
    const cols = this.columns();
    const filtered = filterRows(searchRows(rows, this.search(), cols), this.filters(), cols);
    return sortRows(filtered, this.sort(), cols);
  });
  protected readonly totalRows = computed(() => (this.serverSide() ? (this.total() ?? this.data().length) : this.processed().length));
  protected readonly rows = computed(() =>
    this.serverSide() || !this.paginated() ? this.processed() : pageRows(this.processed(), this.pageIndex(), this.pageSize()),
  );
  protected readonly isFiltered = computed(() => !!this.search().trim() || Object.values(this.filters()).some((v) => (Array.isArray(v) ? v.length : v)));
  protected readonly skeletonRows = computed(() => Array.from({ length: Math.min(this.pageSize(), 5) }, (_, i) => i));

  protected readonly filterOptions = computed(() => {
    const map = new Map<string, { label: string; value: string }[]>();
    for (const c of this.columns()) if (c.filter === 'select') map.set(c.key, c.filterOptions ?? distinctOptions(this.data(), c));
    return map;
  });

  // ---- mobile card roles ----
  protected readonly cardTitleColumn = computed(() => this.visibleColumns().find((c) => c.mobile === 'title') ?? this.visibleColumns().find((c) => !c.mobile || c.mobile === 'field'));
  protected readonly cardSubtitleColumn = computed(() => this.visibleColumns().find((c) => c.mobile === 'subtitle'));
  protected readonly cardFieldColumns = computed(() => {
    const title = this.cardTitleColumn();
    const sub = this.cardSubtitleColumn();
    return this.visibleColumns().filter((c) => c !== title && c !== sub && c.mobile !== 'hidden');
  });

  // ---- selection ----
  private readonly selectedKeys = computed(() => new Set(this.selection().map((r) => this.key(r))));
  protected readonly allOnPageSelected = computed(() => this.rows().length > 0 && this.rows().every((r) => this.selectedKeys().has(this.key(r))));
  protected readonly someOnPageSelected = computed(() => !this.allOnPageSelected() && this.rows().some((r) => this.selectedKeys().has(this.key(r))));

  constructor() {
    // Restore persisted state once the key is known.
    effect(() => {
      const key = this.stateKey();
      if (!key) return;
      untracked(() => {
        const s = this.store.get<PersistedState>(key, {});
        if (s.pageSize) this.pageSize.set(s.pageSize);
        if (s.sort !== undefined) this.sort.set(s.sort);
        if (s.hidden) this.hidden.set(new Set(s.hidden));
      });
    });
    // Initial hidden columns from definitions.
    effect(() => {
      const initial = this.columns().filter((c) => c.hidden).map((c) => c.key);
      untracked(() => {
        if (!this.stateKey() || !this.store.get<PersistedState>(this.stateKey()!, {}).hidden) this.hidden.set(new Set(initial));
      });
    });
    effect(() => {
      const key = this.stateKey();
      const state: PersistedState = { pageSize: this.pageSize(), sort: this.sort(), hidden: [...this.hidden()] };
      if (key) this.store.set(key, state);
    });
    // Keep the page index valid when data shrinks.
    effect(() => {
      if (this.serverSide() || !this.paginated()) return;
      const last = Math.max(0, Math.ceil(this.totalRows() / this.pageSize()) - 1);
      if (untracked(this.pageIndex) > last) this.pageIndex.set(last);
    });
    // Server-side: emit a query whenever the state changes.
    effect(() => {
      const q: GfkTableQuery = { search: this.search(), sort: this.sort(), filters: this.filters(), pageIndex: this.pageIndex(), pageSize: this.pageSize() };
      if (this.serverSide()) untracked(() => this.query.emit(q));
    });
    // Announce result counts after searching / filtering.
    const say = debounce((n: number) => announce(this.l().results(n)), 600);
    effect(() => {
      const n = this.totalRows();
      if (this.isFiltered()) say(n);
    });
    this.destroyRef.onDestroy(() => {
      clearTimeout(this.searchTimer);
      say.cancel();
    });
  }

  key(row: T): unknown {
    const t = this.trackBy();
    if (typeof t === 'function') return t(row);
    const v = row != null && typeof row === 'object' ? (row as Record<string, unknown>)[t] : undefined;
    return v ?? row;
  }

  protected text(row: T, col: GfkColumn<T>): string {
    return cellText(row, col, this.l());
  }

  protected cellContext(row: T, col: GfkColumn<T>, index: number): GfkCellContext<T> {
    return { $implicit: row, value: cellValue(row, col), column: col, index };
  }

  protected cellClass(row: T, col: GfkColumn<T>): string {
    const custom = typeof col.cellClass === 'function' ? col.cellClass(row) : (col.cellClass ?? '');
    return [col.align === 'end' ? 'gfk-table__num' : '', col.align === 'center' ? 'gfk-text-center' : '', col.sticky ? 'gfk-table__sticky-start' : '', col.wrap ? 'gfk-table__wrap-text' : 'gfk-table__nowrap', custom].join(' ');
  }

  protected badgeIntent(row: T, col: GfkColumn<T>): string | null {
    return col.badge ? col.badge(cellValue(row, col), row) : null;
  }

  protected isSortable(col: GfkColumn<T>): boolean {
    return this.sortable() && col.sortable !== false;
  }

  protected ariaSort(col: GfkColumn<T>): 'ascending' | 'descending' | 'none' | null {
    if (!this.isSortable(col)) return null;
    const s = this.sort();
    return s?.key === col.key ? (s.direction === 'asc' ? 'ascending' : 'descending') : 'none';
  }

  toggleSort(col: GfkColumn<T>): void {
    this.sort.set(nextSort(this.sort(), col.key));
    this.pageIndex.set(0);
  }

  protected onSearchInput(value: string): void {
    this.searchText.set(value);
    clearTimeout(this.searchTimer);
    const apply = (): void => {
      this.search.set(value);
      this.pageIndex.set(0);
    };
    if (this.searchDebounce() <= 0) apply();
    else this.searchTimer = setTimeout(apply, this.searchDebounce());
  }

  clearSearchAndFilters(): void {
    clearTimeout(this.searchTimer);
    this.searchText.set('');
    this.search.set('');
    this.filters.set({});
    this.pageIndex.set(0);
  }

  setFilter(key: string, value: string): void {
    this.filters.update((f) => ({ ...f, [key]: value || undefined }));
    this.pageIndex.set(0);
  }

  protected filterValue(key: string): string {
    const v = this.filters()[key];
    return Array.isArray(v) ? (v[0] ?? '') : (v ?? '');
  }

  protected isHidden(key: string): boolean {
    return this.hidden().has(key);
  }

  toggleColumn(key: string): void {
    this.hidden.update((h) => {
      const next = new Set(h);
      if (next.has(key)) next.delete(key);
      else if (this.columns().length - next.size > 1) next.add(key);
      return next;
    });
  }

  protected onPage(e: GfkPageEvent): void {
    this.pageIndex.set(e.pageIndex);
    this.pageSize.set(e.pageSize);
  }

  // ---- selection ----
  isSelected(row: T): boolean {
    return this.selectedKeys().has(this.key(row));
  }

  toggleRow(row: T): void {
    const k = this.key(row);
    if (this.selectable() === 'single') {
      this.selection.set(this.isSelected(row) ? [] : [row]);
      return;
    }
    this.selection.update((sel) => (this.isSelected(row) ? sel.filter((r) => this.key(r) !== k) : [...sel, row]));
  }

  toggleAllOnPage(): void {
    const page = this.rows();
    if (this.allOnPageSelected()) {
      const keys = new Set(page.map((r) => this.key(r)));
      this.selection.update((sel) => sel.filter((r) => !keys.has(this.key(r))));
    } else {
      const add = page.filter((r) => !this.isSelected(r));
      this.selection.update((sel) => [...sel, ...add]);
    }
  }

  clearSelection(): void {
    this.selection.set([]);
  }

  protected onRowActivate(row: T, event: Event): void {
    if (!this.rowClickable()) return;
    const target = event.target as HTMLElement;
    if (target.closest('button, a, input, select, textarea, label, [role="menuitem"]')) return;
    this.rowClick.emit(row);
  }

  /** Downloads the filtered + sorted rows (all pages) of the visible columns as CSV. */
  exportCsv(): void {
    const csv = toCsv(this.processed(), this.visibleColumns());
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${this.exportFileName()}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  protected templateFor(key: string): TemplateRef<GfkCellContext<T>> | undefined {
    return this.cellTemplates().get(key) as TemplateRef<GfkCellContext<T>> | undefined;
  }
}
