import { formatCurrency, formatDate, formatNumber } from '@gic-forge-kit/js-utils/format';
import type { GfkColumn, GfkColumnFilters, GfkSort } from './data-table.types';

/** Reads `a.b.c` paths from an object. */
export function getPath(obj: unknown, path: string): unknown {
  let cur: unknown = obj;
  for (const part of path.split('.')) {
    if (cur == null || typeof cur !== 'object') return undefined;
    cur = (cur as Record<string, unknown>)[part];
  }
  return cur;
}

export function cellValue<T>(row: T, col: GfkColumn<T>): unknown {
  return col.value ? col.value(row) : getPath(row, col.key);
}

export function cellText<T>(row: T, col: GfkColumn<T>, labels: { yes: string; no: string } = { yes: 'Yes', no: 'No' }, empty = '—'): string {
  const value = cellValue(row, col);
  if (col.format) return col.format(value, row);
  if (value == null || value === '') return empty;
  switch (col.type) {
    case 'number':
      return typeof value === 'number' ? formatNumber(value) : String(value);
    case 'currency':
      return typeof value === 'number' ? formatCurrency(value, col.currency ?? 'USD') : String(value);
    case 'date':
      return formatDate(value as Date | string | number, { dateStyle: 'medium' });
    case 'datetime':
      return formatDate(value as Date | string | number, { dateStyle: 'medium', timeStyle: 'short' });
    case 'boolean':
      return value ? labels.yes : labels.no;
    default:
      return value instanceof Date ? formatDate(value) : String(value);
  }
}

const norm = (s: string): string => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Global search: every whitespace-separated term must appear in at least one searchable column. */
export function searchRows<T>(rows: readonly T[], term: string, columns: readonly GfkColumn<T>[]): T[] {
  const terms = norm(term.trim()).split(/\s+/).filter(Boolean);
  if (!terms.length) return [...rows];
  const cols = columns.filter((c) => c.searchable !== false);
  return rows.filter((row) => {
    const hay = cols.map((c) => norm(`${cellText(row, c)} ${String(cellValue(row, c) ?? '')}`)).join(' \u0000 ');
    return terms.every((t) => hay.includes(t));
  });
}

/** Column filters: text = contains, select = equals (or any of, for arrays). */
export function filterRows<T>(rows: readonly T[], filters: GfkColumnFilters, columns: readonly GfkColumn<T>[]): T[] {
  const active = Object.entries(filters).filter(([, v]) => (Array.isArray(v) ? v.length > 0 : v != null && v !== ''));
  if (!active.length) return [...rows];
  const byKey = new Map(columns.map((c) => [c.key, c]));
  return rows.filter((row) =>
    active.every(([key, wanted]) => {
      const col = byKey.get(key);
      if (!col) return true;
      const raw = cellValue(row, col);
      if (col.filter === 'select' || Array.isArray(wanted)) {
        const list = Array.isArray(wanted) ? wanted : [wanted!];
        return list.includes(String(raw ?? ''));
      }
      return norm(`${cellText(row, col)} ${String(raw ?? '')}`).includes(norm(String(wanted)));
    }),
  );
}

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

export function compareValues(a: unknown, b: unknown): number {
  const aEmpty = a == null || a === '';
  const bEmpty = b == null || b === '';
  if (aEmpty || bEmpty) return aEmpty && bEmpty ? 0 : aEmpty ? 1 : -1;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
  return collator.compare(String(a), String(b));
}

/** Stable sort. Empty values always go last, whatever the direction. */
export function sortRows<T>(rows: readonly T[], sort: GfkSort | null, columns: readonly GfkColumn<T>[]): T[] {
  if (!sort) return [...rows];
  const col = columns.find((c) => c.key === sort.key);
  if (!col) return [...rows];
  const dir = sort.direction === 'desc' ? -1 : 1;
  return rows
    .map((row, i) => ({ row, i, v: cellValue(row, col) }))
    .sort((x, y) => {
      const xEmpty = x.v == null || x.v === '';
      const yEmpty = y.v == null || y.v === '';
      if (!col.sortCompare && (xEmpty || yEmpty)) return xEmpty === yEmpty ? x.i - y.i : xEmpty ? 1 : -1;
      const r = col.sortCompare ? col.sortCompare(x.row, y.row) : compareValues(x.v, y.v);
      return r !== 0 ? r * dir : x.i - y.i;
    })
    .map((x) => x.row);
}

export function pageRows<T>(rows: readonly T[], pageIndex: number, pageSize: number): T[] {
  const start = pageIndex * pageSize;
  return rows.slice(start, start + pageSize);
}

/** Next sort state when a header is clicked: none → asc → desc → none. */
export function nextSort(current: GfkSort | null, key: string): GfkSort | null {
  if (!current || current.key !== key) return { key, direction: 'asc' };
  if (current.direction === 'asc') return { key, direction: 'desc' };
  return null;
}

/** Unique values of a column, for select filters. */
export function distinctOptions<T>(rows: readonly T[], col: GfkColumn<T>): { label: string; value: string }[] {
  const seen = new Map<string, string>();
  for (const row of rows) {
    const v = cellValue(row, col);
    if (v == null || v === '') continue;
    const key = String(v);
    if (!seen.has(key)) seen.set(key, cellText(row, col));
  }
  return [...seen.entries()].sort((a, b) => collator.compare(a[1], b[1])).map(([value, label]) => ({ value, label }));
}

const csvCell = (text: string): string => {
  // Neutralise spreadsheet formulas (CSV injection) and quote when needed.
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export function toCsv<T>(rows: readonly T[], columns: readonly GfkColumn<T>[]): string {
  const cols = columns.filter((c) => c.exportable !== false);
  const lines = [cols.map((c) => csvCell(c.header)).join(',')];
  for (const row of rows) lines.push(cols.map((c) => csvCell(cellText(row, c, undefined, ''))).join(','));
  return lines.join('\r\n');
}
