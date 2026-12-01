import { beforeEach, describe, expect, it, vi } from 'vitest';
import { contrastRatio, hexToRgb, luminance, meetsWcag, readCssVar, readableTextColor, rgbToHex } from '../src/color';
import {
  THEME_PREPAINT_SNIPPET,
  getDensity,
  getStoredTheme,
  getTheme,
  resolveTheme,
  setDensity,
  setTheme,
  toggleTheme,
  watchSystemTheme,
} from '../src/theme';

describe('color', () => {
  it('converts hex', () => {
    expect(hexToRgb('#0066CC')).toEqual([0, 102, 204]);
    expect(hexToRgb('#fff')).toEqual([255, 255, 255]);
    expect(rgbToHex([0, 102, 204])).toBe('#0066CC');
    expect(() => hexToRgb('nope')).toThrow();
  });

  it('computes WCAG contrast', () => {
    expect(luminance('#FFFFFF')).toBeCloseTo(1);
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21);
    expect(contrastRatio('#0066CC', '#FFFFFF')).toBeCloseTo(5.57, 1);
    expect(meetsWcag('#0066CC', '#FFFFFF')).toBe(true);
    expect(meetsWcag('#0066CC', '#FFFFFF', 'AAA')).toBe(false);
    expect(meetsWcag('#0066CC', '#FFFFFF', 'AAA', 'large')).toBe(true);
    expect(meetsWcag('#999999', '#FFFFFF', 'AA', 'large')).toBe(false);
    expect(readableTextColor('#0066CC')).toBe('#FFFFFF');
    expect(readableTextColor('#FFC857')).toBe('#000000');
  });

  it('reads css variables', () => {
    document.documentElement.style.setProperty('--gfk-test', ' 12px ');
    expect(readCssVar('--gfk-test')).toBe('12px');
  });
});

describe('theme', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-gfk-theme');
    document.documentElement.removeAttribute('data-gfk-density');
  });

  it('defaults to light', () => {
    expect(getTheme()).toBe('light');
    expect(getStoredTheme()).toBeNull();
  });

  it('sets, persists and toggles', () => {
    setTheme('dark');
    expect(document.documentElement.getAttribute('data-gfk-theme')).toBe('dark');
    expect(getStoredTheme()).toBe('dark');
    expect(toggleTheme()).toBe('light');
    setTheme('dark', { persist: false });
    expect(getStoredTheme()).toBe('light');
  });

  it('resolves system theme', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('dark'), addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    expect(resolveTheme('system')).toBe('dark');
    expect(resolveTheme('light')).toBe('light');
    const stop = watchSystemTheme(() => undefined);
    stop();
    vi.unstubAllGlobals();
  });

  it('sets density', () => {
    expect(getDensity()).toBe('comfortable');
    setDensity('compact');
    expect(getDensity()).toBe('compact');
    expect(localStorage.getItem('gfk:density')).toBe('compact');
  });

  it('provides a pre-paint snippet that applies the stored theme', () => {
    localStorage.setItem('gfk:theme', 'dark');
    new Function(THEME_PREPAINT_SNIPPET)();
    expect(document.documentElement.getAttribute('data-gfk-theme')).toBe('dark');
  });
});
