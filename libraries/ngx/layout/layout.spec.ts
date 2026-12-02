import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { GfkThemeService } from '@gic-forge-kit/ngx';
import { expectNoAxeViolations } from '../test/axe';
import { GFK_LAYOUT, type GfkBreadcrumbItem } from './layout';

@Component({
  imports: [GFK_LAYOUT],
  template: `
    <gfk-shell mainId="content">
      <gfk-app-bar>
        <span gfkAppBarBrand>GIC</span>
        <gfk-theme-toggle />
      </gfk-app-bar>
      <gfk-nav-rail label="Primary">
        <a gfkNavRailItem href="/" icon="gfk:inbox" label="Home" active></a>
        <a gfkNavRailItem href="/inbox" icon="gfk:inbox" label="Inbox" [badge]="badge()"></a>
        <div gfkNavRailFooter><a gfkNavRailItem href="/help" icon="gfk:info" label="Help"></a></div>
      </gfk-nav-rail>
      <gfk-page-header title="Orders" subtitle="All regions">
        <gfk-breadcrumb [items]="crumbs" />
        <button type="button">New order</button>
      </gfk-page-header>
    </gfk-shell>
  `,
})
class Host {
  badge = signal<number | null>(3);
  crumbs: GfkBreadcrumbItem[] = [{ label: 'Home', href: '/' }, { label: 'Sales', href: '/sales' }, { label: 'Orders', href: '/orders' }];
}

const render = () => {
  const f = TestBed.createComponent(Host);
  f.detectChanges();
  return { f, el: f.nativeElement as HTMLElement };
};

describe('GfkShell and layout parts', () => {
  it('links "Skip to content" to a focusable main region', () => {
    const { el } = render();
    const skip = el.querySelector('.gfk-skip-link') as HTMLAnchorElement;
    expect(skip.getAttribute('href')).toBe('#content');
    expect(skip.textContent).toBe('Skip to content');
    const main = el.querySelector('main')!;
    expect(main.id).toBe('content');
    expect(main.getAttribute('tabindex')).toBe('-1');
    expect(main.querySelector('gfk-page-header')).not.toBeNull();
    expect(el.querySelector('gfk-app-bar')!.getAttribute('role')).toBe('banner');
    expect(el.querySelector('[gfkAppBarBrand]')!.className).toBe('gfk-app-bar__brand');
  });

  it('marks the active rail item as the current page and reads badges out', () => {
    const { f, el } = render();
    const rail = el.querySelector('gfk-nav-rail')!;
    expect(rail.getAttribute('role')).toBe('navigation');
    expect(rail.getAttribute('aria-label')).toBe('Primary');
    const [home, inbox] = el.querySelectorAll<HTMLElement>('[gfkNavRailItem]');
    expect(home!.getAttribute('aria-current')).toBe('page');
    expect(home!.classList).toContain('is-active');
    expect(inbox!.hasAttribute('aria-current')).toBe(false);
    expect(inbox!.getAttribute('aria-label')).toBe('Inbox, 3');
    expect(inbox!.querySelector('.gfk-nav-rail__badge')!.textContent).toBe('3');
    expect(el.querySelector('.gfk-nav-rail__footer [gfkNavRailItem]')).not.toBeNull();

    f.componentInstance.badge.set(null);
    f.detectChanges();
    expect(inbox!.hasAttribute('aria-label')).toBe(false);
    expect(inbox!.querySelector('.gfk-nav-rail__badge')).toBeNull();
  });

  it('breadcrumb links every item but the last, which is the current page', () => {
    const { el } = render();
    const crumb = el.querySelector('gfk-breadcrumb')!;
    expect(crumb.getAttribute('aria-label')).toBe('Breadcrumb');
    expect([...crumb.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(['/', '/sales']);
    const current = crumb.querySelector('[aria-current=page]')!;
    expect(current.tagName).toBe('SPAN');
    expect(current.textContent).toBe('Orders');
    expect(el.querySelector('h1.gfk-page-header__title')!.textContent).toBe('Orders');
    expect(el.querySelector('.gfk-page-header__subtitle')!.textContent).toBe('All regions');
  });

  it('theme toggle switches theme and labels the action it will take', () => {
    const { f, el } = render();
    const theme = TestBed.inject(GfkThemeService);
    theme.setTheme('light', false);
    f.detectChanges();
    const button = el.querySelector('gfk-theme-toggle button') as HTMLButtonElement;
    expect(button.getAttribute('aria-label')).toBe('Switch to dark mode');
    button.click();
    f.detectChanges();
    expect(theme.isDark()).toBe(true);
    expect(button.getAttribute('aria-label')).toBe('Switch to light mode');
    expect(button.querySelector('gfk-icon')!.getAttribute('data-icon')).toBe('gfk:light-mode');
    theme.setTheme('light', false);
  });

  it('has no axe violations', async () => {
    const { el } = render();
    await expectNoAxeViolations(el);
  });
});
