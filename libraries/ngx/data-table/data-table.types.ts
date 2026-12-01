import type { GfkIntent } from '@gic-forge-kit/ngx';

export type GfkSortDirection = 'asc' | 'desc';

export interface GfkSort {
  key: string;
  direction: GfkSortDirection;
}

export interface GfkFilterOption {
  label: string;
  value: string;
}

/** One column definition. Everything is optional except `key` and `header`. */
export interface GfkColumn<T = unknown> {
  /** Unique id. Also the property path read from each row (`customer.name`) when `value` is not given. */
  key: string;
  header: string;
  /** Read the cell value. Used for sorting, searching, filtering and default display. */
  value?: (row: T) => unknown;
  /** Display text (default formatting uses `type`). */
  format?: (value: unknown, row: T) => string;
  /** Hints default formatting and sorting. */
  type?: 'text' | 'number' | 'currency' | 'date' | 'datetime' | 'boolean';
  /** ISO currency for `type: 'currency'`. */
  currency?: string;
  /** Default `true` (when the table is sortable). */
  sortable?: boolean;
  sortCompare?: (a: T, b: T) => number;
  /** Included in the global search. Default `true`. */
  searchable?: boolean;
  /** Column filter in the filter row. Default `text` when the table is filterable. */
  filter?: 'text' | 'select' | 'none';
  /** Options for `filter: 'select'`. When omitted they are built from the data. */
  filterOptions?: GfkFilterOption[];
  align?: 'start' | 'center' | 'end';
  width?: string;
  minWidth?: string;
  /** Hidden at start (users can show it from the column menu). */
  hidden?: boolean;
  /** Users may hide/show it. Default `true`. */
  hideable?: boolean;
  /** Stick to the left while scrolling horizontally. */
  sticky?: boolean;
  /** Allow long text to wrap. Default `false` (single line). */
  wrap?: boolean;
  cellClass?: string | ((row: T) => string);
  /** Render as a badge, colour picked per value. */
  badge?: (value: unknown, row: T) => GfkIntent | null;
  /** Role in the mobile card. Default: first visible column = `title`, the rest = `field`. */
  mobile?: 'title' | 'subtitle' | 'field' | 'hidden';
  /** Include in CSV export. Default `true`. */
  exportable?: boolean;
}

export type GfkColumnFilters = Record<string, string | string[] | undefined>;

/** Everything a server needs to fetch one page (server-side mode). */
export interface GfkTableQuery {
  search: string;
  sort: GfkSort | null;
  filters: GfkColumnFilters;
  pageIndex: number;
  pageSize: number;
}

export type GfkSelectionMode = 'none' | 'single' | 'multiple';

export interface GfkDataTableLabels {
  search: string;
  columns: string;
  export: string;
  refresh: string;
  selectAll: string;
  selectRow: string;
  selected: (n: number) => string;
  clearSelection: string;
  actions: string;
  emptyTitle: string;
  emptyDescription: string;
  noResultsTitle: string;
  noResultsDescription: string;
  clearSearch: string;
  results: (n: number) => string;
  filterPlaceholder: string;
  filterAll: string;
  yes: string;
  no: string;
  loading: string;
}
