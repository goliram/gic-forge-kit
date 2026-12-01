import { describe, expect, it } from 'vitest';
import { cellText, compareValues, distinctOptions, filterRows, getPath, nextSort, pageRows, searchRows, sortRows, toCsv } from './data-table.engine';
import type { GfkColumn } from './data-table.types';

interface Row {
  id: number;
  name: string;
  city: { name: string };
  amount: number | null;
  status: string;
  joined: Date;
  active: boolean;
}

const rows: Row[] = [
  { id: 1, name: 'Ada Lovelace', city: { name: 'London' }, amount: 1200, status: 'Active', joined: new Date(2024, 0, 5), active: true },
  { id: 2, name: 'Grace Hopper', city: { name: 'New York' }, amount: 50, status: 'Pending', joined: new Date(2023, 5, 1), active: false },
  { id: 3, name: 'Alan Turing', city: { name: 'London' }, amount: null, status: 'Active', joined: new Date(2025, 2, 9), active: true },
  { id: 4, name: 'Émile Borel', city: { name: 'Paris' }, amount: 300, status: 'Closed', joined: new Date(2022, 1, 1), active: false },
];

const cols: GfkColumn<Row>[] = [
  { key: 'name', header: 'Name' },
  { key: 'city.name', header: 'City', filter: 'select' },
  { key: 'amount', header: 'Amount', type: 'number', align: 'end' },
  { key: 'status', header: 'Status', filter: 'select' },
  { key: 'joined', header: 'Joined', type: 'date' },
  { key: 'active', header: 'Active', type: 'boolean', searchable: false },
];

describe('data table engine', () => {
  it('reads nested paths', () => {
    expect(getPath(rows[0], 'city.name')).toBe('London');
    expect(getPath(rows[0], 'city.zip')).toBeUndefined();
    expect(getPath(null, 'a')).toBeUndefined();
  });

  it('formats cells by type', () => {
    expect(cellText(rows[0]!, cols[2]!)).toMatch(/1,?200/);
    expect(cellText(rows[2]!, cols[2]!)).toBe('—');
    expect(cellText(rows[0]!, cols[5]!)).toBe('Yes');
    expect(cellText(rows[0]!, { key: 'x', header: 'X', format: () => 'custom' })).toBe('custom');
    expect(cellText({ v: 5 }, { key: 'v', header: 'V', type: 'currency', currency: 'USD' })).toMatch(/\$5/);
  });

  it('searches every term across searchable columns, accent-insensitive', () => {
    expect(searchRows(rows, 'london', cols).map((r) => r.id)).toEqual([1, 3]);
    expect(searchRows(rows, 'london ada', cols).map((r) => r.id)).toEqual([1]);
    expect(searchRows(rows, 'emile', cols).map((r) => r.id)).toEqual([4]);
    expect(searchRows(rows, 'yes', cols)).toEqual([]);
    expect(searchRows(rows, '  ', cols)).toHaveLength(4);
  });

  it('filters by column', () => {
    expect(filterRows(rows, { status: 'Active' }, cols).map((r) => r.id)).toEqual([1, 3]);
    expect(filterRows(rows, { 'city.name': ['Paris', 'New York'] }, cols).map((r) => r.id)).toEqual([2, 4]);
    expect(filterRows(rows, { name: 'tur' }, cols).map((r) => r.id)).toEqual([3]);
    expect(filterRows(rows, { name: '', unknown: 'x' }, cols)).toHaveLength(4);
  });

  it('sorts stably with empty values last in both directions', () => {
    expect(sortRows(rows, { key: 'amount', direction: 'asc' }, cols).map((r) => r.id)).toEqual([2, 4, 1, 3]);
    expect(sortRows(rows, { key: 'amount', direction: 'desc' }, cols).map((r) => r.id)).toEqual([1, 4, 2, 3]);
    expect(sortRows(rows, { key: 'joined', direction: 'asc' }, cols).map((r) => r.id)).toEqual([4, 2, 1, 3]);
    expect(sortRows(rows, { key: 'name', direction: 'asc' }, cols).map((r) => r.id)).toEqual([1, 3, 4, 2]);
    expect(sortRows(rows, null, cols)).toEqual(rows);
    expect(sortRows(rows, { key: 'missing', direction: 'asc' }, cols)).toEqual(rows);
    const custom: GfkColumn<Row>[] = [{ key: 'id', header: 'Id', sortCompare: (a, b) => b.id - a.id }];
    expect(sortRows(rows, { key: 'id', direction: 'asc' }, custom).map((r) => r.id)).toEqual([4, 3, 2, 1]);
  });

  it('compares values naturally', () => {
    expect(compareValues('item 2', 'item 10')).toBeLessThan(0);
    expect(compareValues(true, false)).toBeGreaterThan(0);
    expect(compareValues(null, null)).toBe(0);
  });

  it('pages and cycles sort state', () => {
    expect(pageRows(rows, 1, 3).map((r) => r.id)).toEqual([4]);
    expect(nextSort(null, 'a')).toEqual({ key: 'a', direction: 'asc' });
    expect(nextSort({ key: 'a', direction: 'asc' }, 'a')).toEqual({ key: 'a', direction: 'desc' });
    expect(nextSort({ key: 'a', direction: 'desc' }, 'a')).toBeNull();
    expect(nextSort({ key: 'a', direction: 'desc' }, 'b')).toEqual({ key: 'b', direction: 'asc' });
  });

  it('builds distinct filter options', () => {
    expect(distinctOptions(rows, cols[1]!)).toEqual([
      { value: 'London', label: 'London' },
      { value: 'New York', label: 'New York' },
      { value: 'Paris', label: 'Paris' },
    ]);
  });

  it('exports CSV safely', () => {
    const csv = toCsv(
      [{ a: '=SUM(A1)', b: 'x, "y"' }],
      [
        { key: 'a', header: 'A' },
        { key: 'b', header: 'B' },
        { key: 'c', header: 'C', exportable: false },
      ],
    );
    expect(csv).toBe('A,B\r\n\'=SUM(A1),"x, ""y"""');
  });
});
