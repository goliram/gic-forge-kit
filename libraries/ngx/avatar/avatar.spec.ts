import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../test/axe';
import { GfkAvatar, GfkAvatarGroup } from './avatar';

@Component({
  imports: [GfkAvatar, GfkAvatarGroup],
  template: `
    <div gfkAvatarGroup>
      <gfk-avatar name="Ada Lovelace" [src]="src()" size="lg" shape="square" />
      <gfk-avatar name="Grace Hopper" />
    </div>
  `,
})
class Host {
  src = signal<string | undefined>('ada.png');
}

describe('GfkAvatar', () => {
  it('shows the image with the name as its label, initials otherwise', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const [ada, grace] = f.nativeElement.querySelectorAll('gfk-avatar') as NodeListOf<HTMLElement>;
    expect(f.nativeElement.querySelector('[gfkAvatarGroup]').className).toBe('gfk-avatar-group');
    expect(ada!.getAttribute('role')).toBe('img');
    expect(ada!.getAttribute('aria-label')).toBe('Ada Lovelace');
    expect([...ada!.classList].sort()).toEqual(['gfk-avatar', 'gfk-avatar--lg', 'gfk-avatar--square']);
    expect(ada!.querySelector('img')!.getAttribute('alt')).toBe('Ada Lovelace');
    expect([...grace!.classList].sort()).toEqual(['gfk-avatar', 'gfk-avatar--md']);
    expect(grace!.textContent!.trim()).toBe('GH');
  });

  it('falls back to initials when the image fails to load', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const ada = f.nativeElement.querySelector('gfk-avatar') as HTMLElement;
    ada.querySelector('img')!.dispatchEvent(new Event('error'));
    f.detectChanges();
    expect(ada.querySelector('img')).toBeNull();
    expect(ada.textContent!.trim()).toBe('AL');
  });

  it('has no axe violations', async () => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.src.set(undefined);
    f.detectChanges();
    await expectNoAxeViolations(f.nativeElement);
  });
});
