/** Colour helpers. Same maths as the token build, so runtime checks match build-time checks. */

export type Rgb = [number, number, number];

/** `#RRGGBB` or `#RGB` → [r, g, b] in 0..255. Throws on invalid input. */
export function hexToRgb(hex: string): Rgb {
  let h = hex.trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(h)) h = h.split('').map((c) => c + c).join('');
  if (!/^[0-9a-f]{6}$/i.test(h)) throw new Error(`Invalid hex colour: ${hex}`);
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex([r, g, b]: Rgb): string {
  return '#' + [r, g, b].map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('').toUpperCase();
}

/** WCAG relative luminance (0..1). */
export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * WCAG contrast ratio between two colours (1..21).
 * @example contrastRatio('#0066CC', '#FFFFFF') // 5.57
 */
export function contrastRatio(a: string, b: string): number {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/**
 * Does the pair meet WCAG 2.2? `large` = ≥ 18.66px bold or ≥ 24px regular.
 * @example meetsWcag('#6E6E73', '#FFFFFF') // true (AA, 5.07)
 */
export function meetsWcag(fg: string, bg: string, level: 'AA' | 'AAA' = 'AA', size: 'normal' | 'large' = 'normal'): boolean {
  const min = level === 'AAA' ? (size === 'large' ? 4.5 : 7) : size === 'large' ? 3 : 4.5;
  return contrastRatio(fg, bg) >= min;
}

/** Picks black or white text, whichever contrasts more with `bg`. */
export function readableTextColor(bg: string, dark = '#000000', light = '#FFFFFF'): string {
  return contrastRatio(dark, bg) >= contrastRatio(light, bg) ? dark : light;
}

/** Reads a CSS custom property (e.g. `--gfk-color-primary`) from an element. */
export function readCssVar(name: string, el?: Element): string {
  if (typeof getComputedStyle === 'undefined' || typeof document === 'undefined') return '';
  return getComputedStyle(el ?? document.documentElement).getPropertyValue(name).trim();
}
