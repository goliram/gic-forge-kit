import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../test/axe';
import { GfkTooltip } from './tooltip';

@Component({
  imports: [GfkTooltip],
  template: `<button type="button" aria-label="Refresh" [gfkTooltip]="text()" gfkTooltipPosition="bottom" gfkTooltipDelay="300">↻</button>`,
})
class Host {
  text = signal('Refresh data');
}

const render = () => {
  const f = TestBed.createComponent(Host);
  f.detectChanges();
  return { f, button: f.nativeElement.querySelector('button') as HTMLButtonElement };
};
const panel = () => document.querySelector('.gfk-tooltip') as HTMLElement | null;

describe('GfkTooltip', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('shows after the hover delay and links itself with aria-describedby', () => {
    const { f, button } = render();
    button.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(299);
    expect(panel()).toBeNull();
    vi.advanceTimersByTime(1);
    f.detectChanges();
    const tip = panel()!;
    expect(tip.getAttribute('role')).toBe('tooltip');
    expect(tip.textContent).toBe('Refresh data');
    expect(button.getAttribute('aria-describedby')).toBe(tip.id);

    button.dispatchEvent(new MouseEvent('mouseleave'));
    vi.advanceTimersByTime(80);
    f.detectChanges();
    expect(panel()).toBeNull();
    expect(button.hasAttribute('aria-describedby')).toBe(false);
  });

  it('shows at once on keyboard focus and Escape hides it', () => {
    const { f, button } = render();
    button.dispatchEvent(new FocusEvent('focusin'));
    vi.advanceTimersByTime(0);
    f.detectChanges();
    expect(panel()).not.toBeNull();
    button.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    vi.advanceTimersByTime(0);
    f.detectChanges();
    expect(panel()).toBeNull();

    button.dispatchEvent(new FocusEvent('focusin'));
    vi.advanceTimersByTime(0);
    button.dispatchEvent(new FocusEvent('focusout'));
    vi.advanceTimersByTime(80);
    expect(panel()).toBeNull();
  });

  it('does nothing without text and cleans up on destroy', () => {
    const { f, button } = render();
    f.componentInstance.text.set('');
    f.detectChanges();
    button.dispatchEvent(new FocusEvent('focusin'));
    vi.advanceTimersByTime(500);
    expect(panel()).toBeNull();

    f.componentInstance.text.set('Refresh data');
    f.detectChanges();
    button.dispatchEvent(new FocusEvent('focusin'));
    vi.advanceTimersByTime(0);
    expect(panel()).not.toBeNull();
    f.destroy();
    expect(panel()).toBeNull();
  });

  it('has no axe violations while shown', async () => {
    const { f, button } = render();
    button.dispatchEvent(new FocusEvent('focusin'));
    vi.advanceTimersByTime(0);
    f.detectChanges();
    vi.useRealTimers();
    await expectNoAxeViolations(document.body);
  });
});
