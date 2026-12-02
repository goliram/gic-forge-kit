import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../test/axe';
import { GFK_MENU } from './menu';

@Component({
  imports: [GFK_MENU],
  template: `
    <button type="button" class="trigger" [gfkMenuTriggerFor]="menu" (menuOpened)="opened = opened + 1">Actions</button>
    <ng-template #menu>
      <div gfkMenu>
        <div gfkMenuLabel>Order</div>
        <button gfkMenuItem (triggered)="picked.set('edit')">Edit</button>
        <button gfkMenuItem disabled>Archive</button>
        <div gfkMenuSeparator></div>
        <button gfkMenuItemCheckbox [checked]="showTotals()" (triggered)="showTotals.set(!showTotals())">Show totals</button>
        <button gfkMenuItem intent="danger" (triggered)="picked.set('delete')">Delete</button>
      </div>
    </ng-template>
  `,
})
class Host {
  opened = 0;
  picked = signal<string | null>(null);
  showTotals = signal(true);
}

const open = () => {
  const f = TestBed.createComponent(Host);
  f.detectChanges();
  const trigger = f.nativeElement.querySelector('.trigger') as HTMLButtonElement;
  trigger.click();
  f.detectChanges();
  const menu = document.querySelector('.gfk-menu') as HTMLElement;
  return { f, trigger, menu };
};

describe('GfkMenu', () => {
  it('opens a CDK menu with styled, typed items', () => {
    const { f, trigger, menu } = open();
    expect(f.componentInstance.opened).toBe(1);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(menu.getAttribute('role')).toBe('menu');
    const items = menu.querySelectorAll<HTMLElement>('.gfk-menu__item');
    expect(items).toHaveLength(4);
    expect(items[0]!.getAttribute('role')).toBe('menuitem');
    expect(items[1]!.getAttribute('aria-disabled')).toBe('true');
    expect(items[2]!.getAttribute('role')).toBe('menuitemcheckbox');
    expect(items[2]!.getAttribute('aria-checked')).toBe('true');
    expect(items[3]!.classList).toContain('gfk-menu__item--danger');
    expect(items[0]!.classList).not.toContain('gfk-menu__item--danger');
    expect(menu.querySelector('[gfkMenuSeparator]')!.getAttribute('role')).toBe('separator');
    expect(menu.querySelector('[gfkMenuLabel]')!.className).toBe('gfk-menu__label');
  });

  it('runs the item action and closes', () => {
    const { f, trigger, menu } = open();
    (menu.querySelectorAll<HTMLElement>('.gfk-menu__item')[3]!).click();
    f.detectChanges();
    expect(f.componentInstance.picked()).toBe('delete');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('toggles checkbox items', () => {
    const { f, menu } = open();
    (menu.querySelectorAll<HTMLElement>('.gfk-menu__item')[2]!).click();
    f.detectChanges();
    expect(f.componentInstance.showTotals()).toBe(false);
  });

  it('has no axe violations when open', async () => {
    const { f, menu } = open();
    await expectNoAxeViolations(f.nativeElement);
    await expectNoAxeViolations(menu);
  });
});
