import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../test/axe';
import { GfkEmptyState } from './empty-state';

@Component({
  imports: [GfkEmptyState],
  template: `
    <gfk-empty-state title="No orders yet" [description]="description()" [icon]="icon()">
      <button gfkEmptyActions type="button">Create order</button>
    </gfk-empty-state>
  `,
})
class Host {
  description = signal<string | undefined>('Orders you create appear here.');
  icon = signal('gfk:inbox');
}

describe('GfkEmptyState', () => {
  it('shows title, optional description, icon and actions', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const el = f.nativeElement.querySelector('gfk-empty-state') as HTMLElement;
    expect(el.className).toBe('gfk-empty-state');
    expect(el.querySelector('.gfk-empty-state__title')!.textContent).toBe('No orders yet');
    expect(el.querySelector('p')!.textContent).toBe('Orders you create appear here.');
    expect(el.querySelector('gfk-icon')!.getAttribute('data-icon')).toBe('gfk:inbox');
    expect(el.querySelector('.gfk-empty-state__actions button')!.textContent).toBe('Create order');

    f.componentInstance.description.set(undefined);
    f.componentInstance.icon.set('gfk:search');
    f.detectChanges();
    expect(el.querySelector('p')).toBeNull();
    expect(el.querySelector('gfk-icon')!.getAttribute('data-icon')).toBe('gfk:search');
  });

  it('has no axe violations', async () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    await expectNoAxeViolations(f.nativeElement);
  });
});
