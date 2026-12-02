import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../test/axe';
import { GfkProgress, GfkSkeleton } from './progress';

@Component({
  imports: [GfkProgress, GfkSkeleton],
  template: `
    <gfk-progress [value]="value()" max="200" intent="success" label="Upload" />
    <gfk-skeleton width="40px" height="40px" shape="circle" />
    <gfk-skeleton />
  `,
})
class Host {
  value = signal<number | undefined>(50);
}

describe('GfkProgress', () => {
  it('exposes value and range, clamped to 0–100% for the bar', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const bar = f.nativeElement.querySelector('gfk-progress') as HTMLElement;
    expect(bar.getAttribute('role')).toBe('progressbar');
    expect(bar.getAttribute('aria-label')).toBe('Upload');
    expect(bar.getAttribute('aria-valuemin')).toBe('0');
    expect(bar.getAttribute('aria-valuemax')).toBe('200');
    expect(bar.getAttribute('aria-valuenow')).toBe('50');
    expect([...bar.classList].sort()).toEqual(['gfk-progress', 'gfk-progress--success']);
    expect(bar.style.getPropertyValue('--gfk-progress')).toBe('25%');

    f.componentInstance.value.set(500);
    f.detectChanges();
    expect(bar.style.getPropertyValue('--gfk-progress')).toBe('100%');
  });

  it('is indeterminate without a value', () => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.value.set(undefined);
    f.detectChanges();
    const bar = f.nativeElement.querySelector('gfk-progress') as HTMLElement;
    expect(bar.classList).toContain('gfk-progress--indeterminate');
    expect(bar.hasAttribute('aria-valuenow')).toBe(false);
  });

  it('skeletons are hidden from assistive tech and sized from inputs', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const [circle, line] = f.nativeElement.querySelectorAll('gfk-skeleton') as NodeListOf<HTMLElement>;
    expect(circle!.getAttribute('aria-hidden')).toBe('true');
    expect(circle!.classList).toContain('gfk-skeleton--circle');
    expect(circle!.style.width).toBe('40px');
    expect(line!.style.width).toBe('100%');
    expect(line!.style.height).toBe('1em');
  });

  it('has no axe violations', async () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    await expectNoAxeViolations(f.nativeElement);
  });
});
