import { describe, expect, it, vi } from 'vitest';
import { Emitter, debounce, rafThrottle, throttle } from '../src/events';
import { formatCurrency, formatDate, formatFileSize, formatNumber, formatPercent, formatRelativeTime, getDefaultLocale, setDefaultLocale } from '../src/format';
import { deepMerge, isPlainObject, omit, pick } from '../src/object';
import { createStorage, storage } from '../src/storage';
import { escapeHtml, initials, kebabCase, slugify, titleCase, truncate } from '../src/string';
import { normalizeSvg, sanitizeSvg } from '../src/svg';
import { isEmail, isNumeric, isRequired, isUrl, matches, max, maxLength, min, minLength, passwordStrength } from '../src/validation';

describe('events', () => {
  it('debounces, cancels and flushes', () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    const d = debounce(fn, 100);
    d(1);
    d(2);
    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledExactlyOnceWith(2);
    d(3);
    d.cancel();
    vi.advanceTimersByTime(200);
    expect(fn).toHaveBeenCalledTimes(1);
    d(4);
    d.flush();
    expect(fn).toHaveBeenLastCalledWith(4);
    d.flush();
    expect(fn).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });

  it('throttles with trailing call', () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    const t = throttle(fn, 100);
    t(1);
    t(2);
    t(3);
    expect(fn).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenLastCalledWith(3);
    t(4);
    t.cancel();
    vi.advanceTimersByTime(200);
    vi.useRealTimers();
  });

  it('raf-throttles', async () => {
    const fn = vi.fn();
    const r = rafThrottle(fn);
    r(1);
    r(2);
    await new Promise((res) => setTimeout(res, 40));
    expect(fn).toHaveBeenCalledExactlyOnceWith(2);
  });

  it('emits typed events', () => {
    const e = new Emitter<{ save: number }>();
    const h = vi.fn();
    const off = e.on('save', h);
    e.emit('save', 1);
    off();
    e.emit('save', 2);
    e.on('save', h);
    e.clear();
    e.emit('save', 3);
    expect(h).toHaveBeenCalledExactlyOnceWith(1);
  });
});

describe('format', () => {
  it('formats numbers and currency', () => {
    setDefaultLocale('en-US');
    expect(getDefaultLocale()).toBe('en-US');
    expect(formatNumber(1234.5)).toBe('1,234.5');
    expect(formatCurrency(99.9, 'USD')).toBe('$99.90');
    expect(formatPercent(0.256)).toBe('26%');
    expect(formatDate(new Date(2026, 0, 31), { dateStyle: 'medium' })).toBe('Jan 31, 2026');
    expect(formatDate('not a date')).toBe('');
    const now = new Date(2026, 0, 1).getTime();
    expect(formatRelativeTime(now - 3 * 3600_000, now)).toBe('3 hours ago');
    expect(formatRelativeTime(now, now)).toBe('now');
    expect(formatFileSize(1536)).toBe('1.5 KB');
    expect(formatFileSize(10)).toBe('10 B');
    expect(formatFileSize(-1)).toBe('');
    setDefaultLocale(undefined);
  });
});

describe('object', () => {
  it('merges deeply without prototype pollution', () => {
    expect(deepMerge({ a: { b: 1 }, l: [1] }, { a: { c: 2 }, l: [2] })).toEqual({ a: { b: 1, c: 2 }, l: [2] });
    deepMerge({}, JSON.parse('{"__proto__": {"polluted": true}}'));
    expect(({} as Record<string, unknown>)['polluted']).toBeUndefined();
    expect(isPlainObject([])).toBe(false);
    expect(pick({ a: 1, b: 2 }, ['a'])).toEqual({ a: 1 });
    expect(omit({ a: 1, b: 2 }, ['a'])).toEqual({ b: 2 });
  });
});

describe('storage', () => {
  it('stores JSON safely', () => {
    expect(storage.set('x', { a: 1 })).toBe(true);
    expect(storage.get('x', null)).toEqual({ a: 1 });
    storage.remove('x');
    expect(storage.get('x', 'fallback')).toBe('fallback');
    localStorage.setItem('gfk:bad', '{nope');
    expect(storage.get('bad', 0)).toBe(0);
    const s = createStorage('app', 'session');
    s.set('k', 1);
    expect(sessionStorage.getItem('app:k')).toBe('1');
  });
});

describe('string', () => {
  it('transforms strings', () => {
    expect(slugify('Trade Portal – UAT')).toBe('trade-portal-uat');
    expect(kebabCase('myButtonVariant')).toBe('my-button-variant');
    expect(titleCase('trade-portal')).toBe('Trade Portal');
    expect(truncate('Hello world', 8)).toBe('Hello w…');
    expect(truncate('Hi', 8)).toBe('Hi');
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
    expect(initials('Ada  Lovelace Byron')).toBe('AL');
  });
});

describe('svg', () => {
  it('removes scripts, handlers and external links', () => {
    const dirty = `<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><script>alert(1)</script><a href="https://evil"><path d="M0 0" onclick="x()"/></a><use href="#ok"/></svg>`;
    const clean = sanitizeSvg(dirty);
    expect(clean).not.toMatch(/script|onload|onclick|evil/);
    expect(clean).toContain('href="#ok"');
    expect(sanitizeSvg('<div>no</div>')).toBe('');
  });

  it('falls back to regex sanitising without DOMParser', () => {
    vi.stubGlobal('DOMParser', undefined);
    const clean = sanitizeSvg(`<svg onload="x()"><script>bad()</script><a xlink:href="http://e">t</a></svg>`);
    expect(clean).not.toMatch(/script|onload|http:/);
    expect(sanitizeSvg('<p/>')).toBe('');
    vi.unstubAllGlobals();
  });

  it('normalizes size and colour', () => {
    expect(normalizeSvg('<svg width="24" height="24" viewBox="0 0 24 24"></svg>')).toBe(
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"></svg>',
    );
  });
});

describe('validation', () => {
  it('validates values', () => {
    expect(isRequired('')).toBe(false);
    expect(isRequired([])).toBe(false);
    expect(isRequired('x')).toBe(true);
    expect(isEmail('a@b.co')).toBe(true);
    expect(isEmail('a@b')).toBe(false);
    expect(isEmail('')).toBe(true);
    expect(minLength(3)('ab')).toBe(false);
    expect(maxLength(3)('abcd')).toBe(false);
    expect(matches(/^\d+$/)('12')).toBe(true);
    expect(isNumeric('1.5')).toBe(true);
    expect(isNumeric('x')).toBe(false);
    expect(min(5)(4)).toBe(false);
    expect(max(5)(4)).toBe(true);
    expect(isUrl('https://a.b')).toBe(true);
    expect(isUrl('ftp://a.b')).toBe(false);
    expect(isUrl('nope')).toBe(false);
    expect(passwordStrength('')).toBe(0);
    expect(passwordStrength('Abcdef12!')).toBe(4);
  });
});
