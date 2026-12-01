/** Thin, cached wrappers over `Intl`. Pass a locale or use the default set with `setDefaultLocale`. */

let defaultLocale: string | undefined;
const cache = new Map<string, Intl.NumberFormat | Intl.DateTimeFormat | Intl.RelativeTimeFormat>();

export function setDefaultLocale(locale: string | undefined): void {
  defaultLocale = locale;
  cache.clear();
}

export const getDefaultLocale = (): string | undefined => defaultLocale;

function cached<T>(kind: string, locale: string | undefined, options: object, make: () => T): T {
  const key = `${kind}|${locale ?? ''}|${JSON.stringify(options)}`;
  let f = cache.get(key) as T | undefined;
  if (!f) {
    f = make();
    cache.set(key, f as never);
  }
  return f;
}

/** @example formatNumber(1234.5) // "1,234.5" */
export function formatNumber(value: number, options: Intl.NumberFormatOptions = {}, locale = defaultLocale): string {
  return cached('n', locale, options, () => new Intl.NumberFormat(locale, options)).format(value);
}

/** @example formatCurrency(99.9, 'SGD', {}, 'en-SG') // "$99.90" */
export function formatCurrency(value: number, currency: string, options: Intl.NumberFormatOptions = {}, locale = defaultLocale): string {
  return formatNumber(value, { style: 'currency', currency, ...options }, locale);
}

/** @example formatPercent(0.256) // "26%" */
export function formatPercent(value: number, options: Intl.NumberFormatOptions = {}, locale = defaultLocale): string {
  return formatNumber(value, { style: 'percent', maximumFractionDigits: 0, ...options }, locale);
}

/** @example formatDate(new Date(2026, 0, 31), { dateStyle: 'medium' }, 'en-GB') // "31 Jan 2026" */
export function formatDate(value: Date | number | string, options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' }, locale = defaultLocale): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return cached('d', locale, options, () => new Intl.DateTimeFormat(locale, options)).format(date);
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 31536000],
  ['month', 2592000],
  ['week', 604800],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
  ['second', 1],
];

/** @example formatRelativeTime(Date.now() - 3 * 3600_000) // "3 hours ago" */
export function formatRelativeTime(value: Date | number, now: Date | number = Date.now(), locale = defaultLocale): string {
  const diff = (new Date(value).getTime() - new Date(now).getTime()) / 1000;
  const f = cached('r', locale, { numeric: 'auto' }, () => new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }));
  for (const [unit, secs] of UNITS) {
    if (Math.abs(diff) >= secs || unit === 'second') return f.format(Math.round(diff / secs), unit);
  }
  return '';
}

/** @example formatFileSize(1536) // "1.5 KB" */
export function formatFileSize(bytes: number, locale = defaultLocale): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let i = 0;
  let v = bytes;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${formatNumber(v, { maximumFractionDigits: i === 0 ? 0 : 1 }, locale)} ${units[i]}`;
}
