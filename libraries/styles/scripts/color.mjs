// Zero-dependency colour helpers: hex <-> OKLCH, mixing and WCAG contrast.
// OKLab matrices from Björn Ottosson (https://bottosson.github.io/posts/oklab/).

export function parseHex(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) throw new Error(`Not a #RRGGBB colour: ${hex}`);
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255);
}

export function toHex([r, g, b]) {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

const toLinear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const fromLinear = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

export function srgbToOklab(rgb) {
  const [r, g, b] = rgb.map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

export function oklabToLinearSrgb([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

export function hexToOklch(hex) {
  const [L, a, b] = srgbToOklab(parseHex(hex));
  return [L, Math.hypot(a, b), ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360];
}

const inGamut = (lin) => lin.every((v) => v >= -0.0001 && v <= 1.0001);

/** OKLCH -> hex, reducing chroma until the colour fits in sRGB. */
export function oklchToHex([L, C, H]) {
  const h = (H * Math.PI) / 180;
  let c = C;
  for (let i = 0; i < 60; i++) {
    const lin = oklabToLinearSrgb([L, c * Math.cos(h), c * Math.sin(h)]);
    if (inGamut(lin) || c <= 0) return toHex(lin.map((v) => fromLinear(Math.min(1, Math.max(0, v)))));
    c *= 0.95;
  }
  return toHex(oklabToLinearSrgb([L, 0, 0]).map(fromLinear));
}

/** Mix two hex colours in OKLab. `amount` is the share of `a` (0..1). */
export function mix(a, b, amount) {
  const A = srgbToOklab(parseHex(a));
  const B = srgbToOklab(parseHex(b));
  const lab = A.map((v, i) => v * amount + B[i] * (1 - amount));
  return toHex(oklabToLinearSrgb(lab).map((v) => fromLinear(Math.min(1, Math.max(0, v)))));
}

/** Shift OKLCH lightness by `delta` (-1..1). */
export function shiftLightness(hex, delta) {
  const [L, C, H] = hexToOklch(hex);
  return oklchToHex([Math.min(1, Math.max(0, L + delta)), C, H]);
}

export function luminance(hex) {
  const [r, g, b] = parseHex(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

export const isHex = (v) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v.trim());
