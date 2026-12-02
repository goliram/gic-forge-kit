import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../test/axe';
import { GfkDataTable } from './data-table';
import { GFK_DATA_TABLE } from './public-api';
import type { GfkColumn, GfkTableQuery } from './data-table.types';

interface Person {
  id: number;
  name: string;
  role: string;
  salary: number;
}

const people: Person[] = Array.from({ length: 23 }, (_, i) => ({
  id: i + 1,
  name: `Person ${String(i + 1).padStart(2, '0')}`,
  role: i % 3 === 0 ? 'Admin' : 'User',
  salary: 5000 + ((i * 7919) % 23) * 1000,
}));

@Component({
  imports: [GFK_DATA_TABLE],
  template: `
    <gfk-data-table
      title="People"
      [data]="data()"
      [columns]="columns"
      [serverSide]="serverSide()"
      [total]="total()"
      [searchDebounce]="0"
      [filterable]="true"
      [mobileView]="mobileView()"
      [mobileBreakpoint]="breakpoint()"
      selectable="multiple"
      [(selection)]="selection"
      (query)="queries.push($event)"
    >
      <ng-template gfkCell="role" let-row let-value="value"><b class="role">{{ value }}</b></ng-template>
      <ng-template gfkRowActions let-row><button class="edit">Edit {{ row.id }}</button></ng-template>
    </gfk-data-table>
  `,
})
class Host {
  data = signal<Person[]>(people);
  serverSide = signal(false);
  total = signal<number | undefined>(undefined);
  mobileView = signal<'cards' | 'table'>('cards');
  breakpoint = signal<number | undefined>(undefined);
  selection: Person[] = [];
  queries: GfkTableQuery[] = [];
  columns: GfkColumn<Person>[] = [
    { key: 'name', header: 'Name' },
    { key: 'role', header: 'Role', filter: 'select' },
    { key: 'salary', header: 'Salary', type: 'number', align: 'end' },
  ];
}

describe('GfkDataTable', () => {
  let fixture: ComponentFixture<Host>;
  let el: HTMLElement;
  const rows = () => Array.from(el.querySelectorAll('tbody tr'));
  const firstCells = () => rows().map((r) => r.querySelectorAll('td')[1]!.textContent!.trim());
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    localStorage.clear();
    fixture = TestBed.createComponent(Host);
    el = fixture.nativeElement;
    await settle();
  });

  afterEach(() => vi.unstubAllGlobals());

  it('renders the first page with pagination summary', () => {
    expect(rows()).toHaveLength(10);
    expect(el.querySelector('.gfk-pagination__summary')!.textContent).toContain('1–10 of 23');
    expect(el.querySelector('caption')!.textContent).toContain('People');
  });

  it('uses custom cell templates and row actions', () => {
    expect(el.querySelector('.role')!.textContent).toBe('Admin');
    expect(el.querySelector('.edit')!.textContent).toContain('Edit 1');
  });

  it('searches globally and shows a no-results state', async () => {
    const input = el.querySelector<HTMLInputElement>('input[type=search]')!;
    input.value = 'admin';
    input.dispatchEvent(new Event('input'));
    await settle();
    expect(rows().length).toBe(8); // every third person
    input.value = 'person 07';
    input.dispatchEvent(new Event('input'));
    await settle();
    expect(rows().length).toBe(1);
    input.value = 'zzz';
    input.dispatchEvent(new Event('input'));
    await settle();
    expect(rows().length).toBe(0);
    expect(el.textContent).toContain('No matching results');
    el.querySelector<HTMLButtonElement>('.gfk-data-table__state button')!.click();
    await settle();
    expect(rows().length).toBe(10);
  });

  it('sorts with header buttons and sets aria-sort', async () => {
    const header = el.querySelectorAll('thead th')[3]!; // checkbox, name, role, salary
    header.querySelector('button')!.click();
    await settle();
    expect(header.getAttribute('aria-sort')).toBe('ascending');
    header.querySelector('button')!.click();
    await settle();
    expect(header.getAttribute('aria-sort')).toBe('descending');
    const salaries = rows().map((r) => Number(r.querySelectorAll('td')[3]!.textContent!.replace(/\D/g, '')));
    expect([...salaries].sort((a, b) => b - a)).toEqual(salaries);
  });

  it('filters with the select filter row', async () => {
    const select = el.querySelector<HTMLSelectElement>('.gfk-table__filter-row select')!;
    select.value = 'Admin';
    select.dispatchEvent(new Event('change'));
    await settle();
    expect(rows().every((r) => r.textContent!.includes('Admin'))).toBe(true);
    expect(el.querySelector('.gfk-pagination__summary')!.textContent).toContain('of 8');
  });

  it('paginates', async () => {
    el.querySelector<HTMLButtonElement>('[aria-label="Next page"]')!.click();
    await settle();
    expect(firstCells()[0]).toBe('Person 11');
    el.querySelector<HTMLButtonElement>('[aria-label="Last page"]')!.click();
    await settle();
    expect(rows()).toHaveLength(3);
  });

  it('selects rows and all rows on the page', async () => {
    const boxes = () => el.querySelectorAll<HTMLInputElement>('tbody input[type=checkbox]');
    boxes()[0]!.click();
    await settle();
    expect(fixture.componentInstance.selection.map((p) => p.id)).toEqual([1]);
    expect(el.querySelector('.gfk-data-table__selection-bar')!.textContent).toContain('1 selected');
    el.querySelector<HTMLInputElement>('thead input[type=checkbox]')!.click();
    await settle();
    expect(fixture.componentInstance.selection).toHaveLength(10);
    el.querySelector<HTMLInputElement>('thead input[type=checkbox]')!.click();
    await settle();
    expect(fixture.componentInstance.selection).toHaveLength(0);
  });

  it('switches to cards below the mobile breakpoint', async () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('max-width'), addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    fixture = TestBed.createComponent(Host);
    el = fixture.nativeElement;
    fixture.componentInstance.breakpoint.set(1200);
    await settle();
    expect(el.querySelector('table')).toBeNull();
    const cards = el.querySelectorAll('.gfk-data-card');
    expect(cards).toHaveLength(10);
    expect(cards[0]!.querySelector('.gfk-data-card__title')!.textContent).toContain('Person 01');
    expect(cards[0]!.querySelector('dl')!.textContent).toContain('Role');
    fixture.componentInstance.mobileView.set('table');
    await settle();
    expect(el.querySelector('table')).not.toBeNull();
  });

  it('emits queries and shows server totals in server-side mode', async () => {
    const host = fixture.componentInstance;
    host.serverSide.set(true);
    host.total.set(500);
    host.data.set(people.slice(0, 10));
    await settle();
    expect(host.queries.at(-1)).toEqual({ search: '', sort: null, filters: {}, pageIndex: 0, pageSize: 10 });
    expect(el.querySelector('.gfk-pagination__summary')!.textContent).toContain('of 500');
    el.querySelector<HTMLButtonElement>('[aria-label="Next page"]')!.click();
    await settle();
    expect(host.queries.at(-1)!.pageIndex).toBe(1);
  });

  it('has no axe violations', async () => {
    await expectNoAxeViolations(el);
  });
});

@Component({
  imports: [GFK_DATA_TABLE],
  template: `
    <gfk-data-table
      title="People"
      [data]="data"
      [columns]="columns"
      [selectable]="selectable()"
      [searchDebounce]="debounce"
      [stateKey]="stateKey"
      exportFileName="people"
      rowClickable
      [(selection)]="selection"
      (rowClick)="clicked.push($event)"
    >
      <ng-template gfkRowActions let-row><button class="edit">Edit {{ row.id }}</button></ng-template>
    </gfk-data-table>
  `,
})
class OptionsHost {
  data = people;
  selectable = signal<'single' | 'multiple'>('single');
  debounce = 200;
  stateKey = 'people-table';
  selection: Person[] = [];
  clicked: Person[] = [];
  columns: GfkColumn<Person>[] = [
    { key: 'name', header: 'Name' },
    { key: 'role', header: 'Role' },
  ];
}

describe('GfkDataTable options', () => {
  let fixture: ComponentFixture<OptionsHost>;
  let table: GfkDataTable<Person>;
  let el: HTMLElement;
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const create = async () => {
    fixture = TestBed.createComponent(OptionsHost);
    el = fixture.nativeElement;
    await settle();
    table = fixture.debugElement.query(By.directive(GfkDataTable)).componentInstance;
  };
  const headers = () => Array.from(el.querySelectorAll('thead tr:first-child th')).map((th) => th.textContent!.trim());

  beforeEach(async () => {
    localStorage.clear();
    await create();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('keeps one row selected in single mode', async () => {
    table.toggleRow(people[0]!);
    table.toggleRow(people[1]!);
    await settle();
    expect(fixture.componentInstance.selection.map((p) => p.id)).toEqual([2]);
    table.toggleRow(people[1]!);
    await settle();
    expect(fixture.componentInstance.selection).toEqual([]);
  });

  it('selects and clears every row on the page in multiple mode', async () => {
    fixture.componentInstance.selectable.set('multiple');
    await settle();
    table.toggleRow(people[0]!);
    table.toggleAllOnPage();
    await settle();
    expect(fixture.componentInstance.selection).toHaveLength(10);
    table.toggleAllOnPage();
    await settle();
    expect(fixture.componentInstance.selection).toEqual([]);
    table.toggleRow(people[3]!);
    table.clearSelection();
    await settle();
    expect(fixture.componentInstance.selection).toEqual([]);
  });

  it('hides columns but never the last visible one', async () => {
    table.toggleColumn('role');
    await settle();
    expect(headers().some((h) => h.includes('Role'))).toBe(false);
    table.toggleColumn('name');
    await settle();
    expect(headers().some((h) => h.includes('Name'))).toBe(true);
    table.toggleColumn('role');
    await settle();
    expect(headers().some((h) => h.includes('Role'))).toBe(true);
  });

  it('restores page size, sort and hidden columns from the state key', async () => {
    table.pageSize.set(25);
    table.sort.set({ key: 'name', direction: 'desc' });
    table.toggleColumn('role');
    await settle();
    fixture.destroy();
    await create();
    expect(table.pageSize()).toBe(25);
    expect(table.sort()).toEqual({ key: 'name', direction: 'desc' });
    expect(headers().some((h) => h.includes('Role'))).toBe(false);
  });

  it('debounces search input', async () => {
    vi.useFakeTimers();
    const input = el.querySelector<HTMLInputElement>('input[type=search]')!;
    input.value = 'Person 07';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(el.querySelectorAll('tbody tr')).toHaveLength(10);
    vi.advanceTimersByTime(200);
    fixture.detectChanges();
    expect(el.querySelectorAll('tbody tr')).toHaveLength(1);
  });

  it('emits rowClick, except when a control inside the row is used', async () => {
    const row = el.querySelector<HTMLElement>('tbody tr')!;
    row.querySelector<HTMLElement>('td:nth-child(2)')!.click();
    row.querySelector<HTMLButtonElement>('.edit')!.click();
    expect(fixture.componentInstance.clicked.map((p) => p.id)).toEqual([1]);
  });

  it('exports the filtered rows of visible columns as CSV', async () => {
    let blob: Blob | undefined;
    vi.spyOn(URL, 'createObjectURL').mockImplementation((b) => ((blob = b as Blob), 'blob:x'));
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      expect(this.download).toBe('people.csv');
    });
    table.exportCsv();
    expect(click).toHaveBeenCalledOnce();
    const text = await blob!.text();
    const lines = text.replace(/^\uFEFF/, '').trim().split(/\r?\n/);
    expect(lines[0]).toBe('Name,Role');
    expect(lines).toHaveLength(24);
  });
});

