import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../test/axe';
import { GfkPagination } from './pagination';

const create = async (length: number, pageIndex = 0, pageSize = 10) => {
  const f = TestBed.createComponent(GfkPagination);
  f.componentRef.setInput('length', length);
  f.componentRef.setInput('pageIndex', pageIndex);
  f.componentRef.setInput('pageSize', pageSize);
  f.detectChanges();
  await f.whenStable();
  return f;
};

const labels = (el: HTMLElement) => Array.from(el.querySelectorAll('.gfk-pagination__pages > *')).map((b) => b.textContent!.trim()).filter(Boolean);

describe('GfkPagination', () => {
  it('shows all pages when few', async () => {
    const f = await create(30);
    expect(labels(f.nativeElement)).toEqual(['1', '2', '3']);
  });

  it('shows ellipses around the current page', async () => {
    const f = await create(500, 10);
    expect(labels(f.nativeElement)).toEqual(['1', '…', '10', '11', '12', '…', '50']);
  });

  it('emits page events and keeps the first item when the size changes', async () => {
    const f = await create(100, 2);
    const events: unknown[] = [];
    f.componentInstance.page.subscribe((e) => events.push(e));
    const select = f.nativeElement.querySelector('select') as HTMLSelectElement;
    select.value = '25';
    select.dispatchEvent(new Event('change'));
    f.detectChanges();
    expect(events.at(-1)).toEqual({ pageIndex: 0, pageSize: 25, length: 100 });
    f.componentInstance.go(99);
    expect(f.componentInstance.pageIndex()).toBe(3);
  });

  it('summarises an empty list', async () => {
    const f = await create(0);
    expect(f.nativeElement.textContent).toContain('0 results');
  });

  it('has no axe violations', async () => {
    const f = await create(120, 5);
    await expectNoAxeViolations(f.nativeElement);
  });
});
