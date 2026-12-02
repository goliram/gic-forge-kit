import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../test/axe';
import { GfkBadge, GfkTag } from './badge';

@Component({
  imports: [GfkBadge, GfkTag],
  template: `
    <gfk-badge>Draft</gfk-badge>
    <gfk-badge intent="success" variant="solid" dot>Active</gfk-badge>
    <gfk-tag intent="info" removable removeLabel="Remove Finance" (removed)="removed = removed + 1">Finance</gfk-tag>
    <gfk-tag>Plain</gfk-tag>
  `,
})
class Host {
  removed = 0;
}

describe('GfkBadge and GfkTag', () => {
  it('builds badge classes from intent, variant and dot', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const [draft, active] = f.nativeElement.querySelectorAll('gfk-badge') as NodeListOf<HTMLElement>;
    expect([...draft!.classList].sort()).toEqual(['gfk-badge', 'gfk-badge--neutral', 'gfk-badge--soft']);
    expect([...active!.classList].sort()).toEqual(['gfk-badge', 'gfk-badge--dot', 'gfk-badge--solid', 'gfk-badge--success']);
  });

  it('only removable tags get a labelled remove button', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const [finance, plain] = f.nativeElement.querySelectorAll('gfk-tag') as NodeListOf<HTMLElement>;
    expect([...finance!.classList].sort()).toEqual(['gfk-tag', 'gfk-tag--info']);
    expect(plain!.querySelector('button')).toBeNull();
    const remove = finance!.querySelector('button')!;
    expect(remove.getAttribute('aria-label')).toBe('Remove Finance');
    remove.click();
    expect(f.componentInstance.removed).toBe(1);
  });

  it('has no axe violations', async () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    await expectNoAxeViolations(f.nativeElement);
  });
});
