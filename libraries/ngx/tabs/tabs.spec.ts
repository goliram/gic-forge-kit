import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../test/axe';
import { GFK_TABS } from './tabs';

@Component({
  imports: [GFK_TABS],
  template: `
    <gfk-tabs label="Sections" [(selected)]="selected">
      <gfk-tab label="One"><p class="one">First</p></gfk-tab>
      <gfk-tab label="Two"><p class="two">Second</p></gfk-tab>
      <gfk-tab label="Three" disabled>Third</gfk-tab>
    </gfk-tabs>
  `,
})
class Host {
  selected = signal<string | undefined>(undefined);
}

describe('GfkTabs', () => {
  it('selects the first tab, switches on click and reports the selection', async () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    await f.whenStable();
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const tabs = el.querySelectorAll<HTMLButtonElement>('[role=tab]');
    expect(tabs).toHaveLength(3);
    expect(tabs[0]!.getAttribute('aria-selected')).toBe('true');
    expect(el.querySelector('.one')).not.toBeNull();
    tabs[1]!.click();
    f.detectChanges();
    await f.whenStable();
    f.detectChanges();
    expect(f.componentInstance.selected()).toBe('Two');
    expect(tabs[1]!.getAttribute('aria-selected')).toBe('true');
    expect(el.querySelector('.two')).not.toBeNull();
    const panels = el.querySelectorAll<HTMLElement>('[role=tabpanel]');
    expect(panels[0]!.hidden).toBe(true);
    f.componentInstance.selected.set('One');
    f.detectChanges();
    await f.whenStable();
    expect(tabs[0]!.getAttribute('aria-selected')).toBe('true');
  });

  it('has no axe violations', async () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    await f.whenStable();
    f.detectChanges();
    await expectNoAxeViolations(f.nativeElement);
  });
});
