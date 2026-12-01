/**
 * Removes anything executable from SVG markup before it is inserted into the page:
 * <script>, <foreignObject>, on* handlers, javascript: URLs and external href/xlink:href.
 * Uses DOMParser in the browser; falls back to a conservative regex in non-DOM environments.
 * @example host.innerHTML = sanitizeSvg(await res.text());
 */
export function sanitizeSvg(markup: string): string {
  if (typeof DOMParser === 'undefined') return regexSanitize(markup);
  const doc = new DOMParser().parseFromString(markup, 'image/svg+xml');
  const svg = doc.documentElement;
  if (!svg || svg.nodeName.toLowerCase() !== 'svg' || doc.getElementsByTagName('parsererror').length) return '';
  svg.querySelectorAll('script, foreignObject, iframe, object, embed, animate[attributeName^="on" i], set').forEach((n) => n.remove());
  const all = [svg, ...Array.from(svg.querySelectorAll('*'))];
  for (const el of all) {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      const value = attr.value.trim().toLowerCase();
      if (name.startsWith('on')) el.removeAttribute(attr.name);
      else if ((name === 'href' || name === 'xlink:href') && !value.startsWith('#')) el.removeAttribute(attr.name);
      else if (value.includes('javascript:')) el.removeAttribute(attr.name);
    }
  }
  return new XMLSerializer().serializeToString(svg);
}

function regexSanitize(markup: string): string {
  if (!/^\s*(<\?xml[^>]*>\s*)?<svg[\s>]/i.test(markup)) return '';
  return markup
    .replace(/<(script|foreignObject|iframe|object|embed)[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<(script|foreignObject|iframe|object|embed)[^>]*\/>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s+(xlink:)?href\s*=\s*("(?!#)[^"]*"|'(?!#)[^']*')/gi, '')
    .replace(/javascript:/gi, '');
}

/** Ensures an SVG scales with its box and inherits text colour. */
export function normalizeSvg(markup: string): string {
  return markup.replace(/<svg\b([^>]*)>/i, (_m, attrs: string) => {
    let a = attrs.replace(/\s(width|height)="[^"]*"/gi, '');
    if (!/\sfill=/i.test(a)) a += ' fill="currentColor"';
    if (!/\saria-hidden=/i.test(a)) a += ' aria-hidden="true"';
    if (!/\sfocusable=/i.test(a)) a += ' focusable="false"';
    return `<svg${a}>`;
  });
}
