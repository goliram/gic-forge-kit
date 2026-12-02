import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { provideGfk } from './config';
import { GfkIcon } from './icon';
import { GfkIconRegistry } from './icon-registry';
import { provideGfkIcons, withClarityIcons, withIconAliases, withIconLiterals } from './icon-sets';
import { GfkThemeService } from './theme.service';
import { GfkBreakpoints } from './breakpoint.service';

describe('GfkThemeService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-gfk-theme');
  });

  it('defaults to light and toggles to dark by choice', () => {
    TestBed.configureTestingModule({ providers: [provideGfk()] });
    const theme = TestBed.inject(GfkThemeService);
    theme.init();
    expect(document.documentElement.getAttribute('data-gfk-theme')).toBe('light');
    expect(localStorage.getItem('gfk:theme')).toBeNull();
    theme.toggleTheme();
    expect(theme.isDark()).toBe(true);
    expect(localStorage.getItem('gfk:theme')).toBe('dark');
    theme.setDensity('compact');
    expect(document.documentElement.getAttribute('data-gfk-density')).toBe('compact');
  });

  it('restores a stored choice', () => {
    localStorage.setItem('gfk:theme', 'dark');
    TestBed.configureTestingModule({ providers: [provideGfk()] });
    const theme = TestBed.inject(GfkThemeService);
    theme.init();
    expect(theme.resolvedTheme()).toBe('dark');
  });
});

describe('GfkBreakpoints', () => {
  it('returns cached signals', () => {
    const bp = TestBed.inject(GfkBreakpoints);
    expect(bp.below(500)).toBe(bp.below(500));
    expect(typeof bp.isMobile()).toBe('boolean');
  });
});

describe('icons', () => {
  const shape = '<path d="M0 0h36v36H0z"/>';

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        provideGfkIcons(
          withIconLiterals('app', { logo: '<svg viewBox="0 0 24 24" onload="x()"><script>bad()</script><path d="M1 1"/></svg>' }),
          withClarityIcons([['user', { outline: shape }]]),
          withIconAliases({ 'gfk:close': 'clarity:user' }),
        ),
      ],
    }),
  );

  it('resolves namespaces, aliases and built-ins, sanitising markup', async () => {
    const reg = TestBed.inject(GfkIconRegistry);
    const logo = (await reg.get('app:logo'))!;
    expect(logo).toContain('<path');
    expect(logo).not.toMatch(/script|onload/);
    expect(logo).toContain('fill="currentColor"');
    expect(await reg.get('clarity:user')).toContain('viewBox="0 0 36 36"');
    expect(await reg.get('gfk:close')).toContain('viewBox="0 0 36 36"');
    expect(await reg.get('gfk:search')).toContain('<path');
    expect(await reg.get('search')).toContain('<path'); // no material set → built-in fallback
    expect(await reg.get('nope:x')).toBeNull();
    expect(reg.get('app:logo')).toBe(reg.get('app:logo'));
  });

  it('renders accessible icons', async () => {
    @Component({ imports: [GfkIcon], template: '<gfk-icon name="gfk:check" /><gfk-icon name="gfk:info" label="Information" size="lg" />' })
    class Host {}
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    await new Promise((r) => setTimeout(r));
    f.detectChanges();
    const [a, b] = Array.from(f.nativeElement.querySelectorAll('gfk-icon')) as HTMLElement[];
    expect(a!.getAttribute('aria-hidden')).toBe('true');
    expect(a!.innerHTML).toContain('<svg');
    expect(b!.getAttribute('role')).toBe('img');
    expect(b!.getAttribute('aria-label')).toBe('Information');
    expect(b!.className).toContain('gfk-icon--lg');
  });
});
