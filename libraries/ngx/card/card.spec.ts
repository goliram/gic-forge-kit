import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../test/axe';
import { GFK_CARD, GfkDivider } from './card';

@Component({
  imports: [GFK_CARD, GfkDivider],
  template: `
    <gfk-card [variant]="variant()" interactive>
      <gfk-card-header title="Orders" subtitle="Last 30 days">
        <button gfkCardActions type="button">More</button>
      </gfk-card-header>
      <gfk-card-body>Body</gfk-card-body>
      <hr gfkDivider />
      <gfk-divider vertical />
      <gfk-card-footer>Footer</gfk-card-footer>
    </gfk-card>
    <gfk-card><gfk-card-header /></gfk-card>
  `,
})
class Host {
  variant = signal<'outlined' | 'elevated' | 'flat'>('elevated');
}

describe('GfkCard', () => {
  it('applies variant and interactive classes', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const card = f.nativeElement.querySelector('gfk-card') as HTMLElement;
    expect(card.classList).toContain('gfk-card');
    expect(card.classList).toContain('gfk-card--elevated');
    expect(card.classList).toContain('gfk-card--interactive');
    f.componentInstance.variant.set('flat');
    f.detectChanges();
    expect(card.classList).toContain('gfk-card--flat');
    expect(card.classList).not.toContain('gfk-card--elevated');
  });

  it('renders header title, subtitle and actions, body, footer and dividers', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect(el.querySelector('h3.gfk-card__title')!.textContent).toBe('Orders');
    expect(el.querySelector('.gfk-card__subtitle')!.textContent).toBe('Last 30 days');
    expect(el.querySelector('.gfk-card__header [gfkCardActions]')).not.toBeNull();
    expect(el.querySelector('gfk-card-body')!.className).toBe('gfk-card__body');
    expect(el.querySelector('gfk-card-footer')!.className).toBe('gfk-card__footer');
    const [hr, vertical] = el.querySelectorAll('.gfk-divider') as NodeListOf<HTMLElement>;
    expect(hr!.getAttribute('role')).toBe('separator');
    expect(hr!.hasAttribute('aria-orientation')).toBe(false);
    expect(vertical!.classList).toContain('gfk-divider--vertical');
    expect(vertical!.getAttribute('aria-orientation')).toBe('vertical');
    const empty = el.querySelectorAll('gfk-card')[1]!;
    expect(empty.querySelector('h3')).toBeNull();
  });

  it('has no axe violations', async () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    await expectNoAxeViolations(f.nativeElement);
  });
});
