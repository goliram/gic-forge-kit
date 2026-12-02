import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../test/axe';
import { GfkButton, provideGfkButtonDefaults } from './button';

@Component({
  imports: [GfkButton],
  template: `
    <button gfkButton [variant]="variant()" intent="danger" size="lg" [loading]="loading()" [disabled]="disabled()" (click)="clicks = clicks + 1">Delete</button>
    <a gfkButton href="#" [disabled]="true">Link</a>
  `,
})
class Host {
  variant = signal<'solid' | 'outline'>('solid');
  loading = signal(false);
  disabled = signal(false);
  clicks = 0;
}

describe('GfkButton', () => {
  it('applies classes from inputs', async () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const btn: HTMLButtonElement = f.nativeElement.querySelector('button');
    for (const c of ['gfk-btn', 'gfk-btn--solid', 'gfk-btn--danger', 'gfk-btn--lg']) expect(btn.classList).toContain(c);
    f.componentInstance.variant.set('outline');
    f.detectChanges();
    await f.whenStable();
    expect(btn.classList).toContain('gfk-btn--outline');
  });

  it('blocks clicks while loading or disabled and stays focusable', async () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const btn: HTMLButtonElement = f.nativeElement.querySelector('button');
    btn.click();
    expect(f.componentInstance.clicks).toBe(1);
    f.componentInstance.loading.set(true);
    f.detectChanges();
    expect(btn.getAttribute('aria-busy')).toBe('true');
    expect(btn.querySelector('gfk-spinner')).not.toBeNull();
    btn.click();
    expect(f.componentInstance.clicks).toBe(1);
    expect(btn.hasAttribute('disabled')).toBe(false);
    const link: HTMLAnchorElement = f.nativeElement.querySelector('a');
    expect(link.getAttribute('tabindex')).toBe('-1');
    expect(link.getAttribute('aria-disabled')).toBe('true');
  });

  it('takes defaults from provideGfkButtonDefaults', () => {
    TestBed.configureTestingModule({ providers: [provideGfkButtonDefaults({ size: 'sm', variant: 'soft' })] });
    @Component({ imports: [GfkButton], template: '<button gfkButton>Go</button>' })
    class Plain {}
    const f = TestBed.createComponent(Plain);
    f.detectChanges();
    expect(f.nativeElement.querySelector('button').className).toContain('gfk-btn--soft');
    expect(f.nativeElement.querySelector('button').className).toContain('gfk-btn--sm');
    vi.restoreAllMocks();
  });

  it('has no axe violations', async () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    await f.whenStable();
    await expectNoAxeViolations(f.nativeElement);
  });
});
