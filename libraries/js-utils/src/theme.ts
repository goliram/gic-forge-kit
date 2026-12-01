import { isBrowser } from './dom';

export type GfkTheme = 'light' | 'dark' | 'system' | (string & {});
export type GfkDensity = 'comfortable' | 'compact';

export const THEME_STORAGE_KEY = 'gfk:theme';
export const DENSITY_STORAGE_KEY = 'gfk:density';
export const THEME_ATTRIBUTE = 'data-gfk-theme';
export const DENSITY_ATTRIBUTE = 'data-gfk-density';

const read = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* private mode / blocked storage – theme still applies for this page */
  }
};

/**
 * Applies a theme to `<html>` (or `root`) and optionally remembers it.
 * Light is the default; dark only when the user chooses it.
 * @example setTheme('dark');
 */
export function setTheme(theme: GfkTheme, options: { persist?: boolean; root?: HTMLElement } = {}): void {
  if (!isBrowser()) return;
  (options.root ?? document.documentElement).setAttribute(THEME_ATTRIBUTE, theme);
  if (options.persist !== false) write(THEME_STORAGE_KEY, theme);
}

/** The theme currently applied (or stored, or `fallback`). */
export function getTheme(fallback: GfkTheme = 'light'): GfkTheme {
  if (!isBrowser()) return fallback;
  return document.documentElement.getAttribute(THEME_ATTRIBUTE) ?? read(THEME_STORAGE_KEY) ?? fallback;
}

/** The theme stored for this user, or `null`. */
export const getStoredTheme = (): GfkTheme | null => (isBrowser() ? read(THEME_STORAGE_KEY) : null);

/** Resolves `system` to `light` / `dark` using the OS preference. */
export function resolveTheme(theme: GfkTheme): string {
  if (theme !== 'system') return theme;
  return isBrowser() && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** Switches between light and dark. Returns the new theme. */
export function toggleTheme(): GfkTheme {
  const next = resolveTheme(getTheme()) === 'dark' ? 'light' : 'dark';
  setTheme(next);
  return next;
}

export function setDensity(density: GfkDensity, options: { persist?: boolean; root?: HTMLElement } = {}): void {
  if (!isBrowser()) return;
  (options.root ?? document.documentElement).setAttribute(DENSITY_ATTRIBUTE, density);
  if (options.persist !== false) write(DENSITY_STORAGE_KEY, density);
}

export function getDensity(fallback: GfkDensity = 'comfortable'): GfkDensity {
  if (!isBrowser()) return fallback;
  return (document.documentElement.getAttribute(DENSITY_ATTRIBUTE) ?? read(DENSITY_STORAGE_KEY) ?? fallback) as GfkDensity;
}

/** Calls `callback` when the OS colour scheme changes. Returns a cleanup function. */
export function watchSystemTheme(callback: (scheme: 'light' | 'dark') => void): () => void {
  if (!isBrowser() || !window.matchMedia) return () => undefined;
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const listener = (e: MediaQueryListEvent): void => callback(e.matches ? 'dark' : 'light');
  mq.addEventListener('change', listener);
  return () => mq.removeEventListener('change', listener);
}

/**
 * Inline script for `<head>` that applies the stored theme before first paint (no flash).
 * @example `<script>${THEME_PREPAINT_SNIPPET}</script>`
 */
export const THEME_PREPAINT_SNIPPET =
  `(function(){try{var d=document.documentElement,t=localStorage.getItem('${THEME_STORAGE_KEY}'),n=localStorage.getItem('${DENSITY_STORAGE_KEY}');` +
  `d.setAttribute('${THEME_ATTRIBUTE}',t||'light');if(n)d.setAttribute('${DENSITY_ATTRIBUTE}',n)}catch(e){}})();`;
