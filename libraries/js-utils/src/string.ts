/** @example slugify('Trade Portal – UAT') // "trade-portal-uat" */
export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** @example kebabCase('myButtonVariant') // "my-button-variant" */
export function kebabCase(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();
}

/** @example titleCase('trade-portal') // "Trade Portal" */
export function titleCase(value: string): string {
  return value
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/** @example truncate('Hello world', 8) // "Hello w…" */
export function truncate(value: string, max: number, ellipsis = '…'): string {
  return value.length <= max ? value : value.slice(0, Math.max(0, max - ellipsis.length)) + ellipsis;
}

/** Escapes `& < > " '` for safe HTML text. */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

/** Initials for avatars. @example initials('Ada Lovelace') // "AL" */
export function initials(name: string, max = 2): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, max)
    .map((p) => p[0]!.toUpperCase())
    .join('');
}
