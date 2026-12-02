import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../test/axe';
import { GfkSpinner } from './spinner';

@Component({
  imports: [GfkSpinner],
  template: `
    <gfk-spinner size="lg" label="Loading orders" />
    <gfk-spinner size="sm" />
  `,
})
class Host {}

describe('GfkSpinner', () => {
  it('is a status with a label, hidden when decorative', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const [labelled, decorative] = f.nativeElement.querySelectorAll('gfk-spinner') as NodeListOf<HTMLElement>;
    expect(labelled!.getAttribute('role')).toBe('status');
    expect(labelled!.getAttribute('aria-label')).toBe('Loading orders');
    expect(labelled!.hasAttribute('aria-hidden')).toBe(false);
    expect(labelled!.classList).toContain('gfk-spinner--lg');
    expect(decorative!.hasAttribute('role')).toBe(false);
    expect(decorative!.getAttribute('aria-hidden')).toBe('true');
    expect(decorative!.classList).toContain('gfk-spinner--sm');
  });

  it('has no axe violations', async () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    await expectNoAxeViolations(f.nativeElement);
  });
});
