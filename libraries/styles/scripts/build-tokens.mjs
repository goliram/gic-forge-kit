#!/usr/bin/env node
// Reads gfk.config.json (the single source of truth) and writes:
//   dist/css/tokens.css          CSS custom properties for every theme
//   src/generated/_tokens.scss   Sass maps (breakpoints etc.) for the SCSS build
//   dist/tokens/tokens.json      resolved values (docs swatches, Figma, other tools)
//   dist/tokens/index.js/.d.ts   typed values for TypeScript
// It fails if any required colour pair is below WCAG 2.2 AA contrast.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { contrast, hexToOklch, isHex, mix, oklchToHex, shiftLightness } from './color.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(readFileSync(resolve(root, 'gfk.config.json'), 'utf8'));
const P = '--gfk-';
const STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];
// Target OKLCH lightness per step; 600 is the seed itself.
const LIGHTNESS = { 50: 0.975, 100: 0.945, 200: 0.89, 300: 0.81, 400: 0.71, 500: 0.62, 700: -0.08, 800: -0.16, 900: -0.24, 950: -0.31 };
const CHROMA = { 50: 0.12, 100: 0.25, 200: 0.45, 300: 0.7, 400: 0.9, 500: 1, 700: 0.95, 800: 0.85, 900: 0.7, 950: 0.55 };

// ---------- 1. palettes ----------
const palettes = {};
const resolveRef = (value, where) => {
  if (typeof value !== 'string') throw new Error(`${where}: expected a colour string`);
  const m = /^\{([\w-]+)\.([\w-]+)\}$/.exec(value.trim());
  if (!m) return value.trim();
  const [, group, key] = m;
  if (group === 'brand' && config.brand[key]) return config.brand[key].toUpperCase();
  const hit = palettes[group]?.[key];
  if (!hit) throw new Error(`${where}: unknown reference ${value}`);
  return hit;
};

for (const [name, def] of Object.entries(config.palettes)) {
  const seed = resolveRef(def.seed, `palettes.${name}.seed`).toUpperCase();
  const [L, C, H] = hexToOklch(seed);
  const scale = {};
  for (const step of STEPS) {
    if (step === '600') scale[step] = seed;
    else {
      const target = LIGHTNESS[step];
      const l = target < 0 ? L + target : Math.max(target, L + 0.02);
      scale[step] = oklchToHex([Math.min(0.99, Math.max(0.08, l)), C * CHROMA[step], H]);
    }
  }
  for (const [step, hex] of Object.entries(def.steps ?? {})) scale[step] = hex.toUpperCase();
  palettes[name] = scale;
}

// ---------- 2. themes ----------
const resolveThemeChain = (name, seen = []) => {
  const t = config.themes[name];
  if (!t) throw new Error(`Unknown theme ${name}`);
  if (!t.extends) return t;
  if (seen.includes(name)) throw new Error(`Theme cycle: ${[...seen, name].join(' -> ')}`);
  const parent = resolveThemeChain(t.extends, [...seen, name]);
  return {
    ...parent,
    ...t,
    surface: { ...parent.surface, ...t.surface },
    intents: { ...parent.intents, ...t.intents },
    default: t.default ?? false,
  };
};

const errors = [];
const check = (theme, label, fg, bg, min) => {
  if (!isHex(fg) || !isHex(bg)) return;
  const ratio = contrast(fg, bg);
  if (ratio + 1e-9 < min) errors.push(`[${theme}] ${label}: ${fg} on ${bg} = ${ratio.toFixed(2)} (needs ${min})`);
};

const themes = {};
for (const name of Object.keys(config.themes)) {
  const t = resolveThemeChain(name);
  const isDark = t.colorScheme === 'dark';
  const s = Object.fromEntries(Object.entries(t.surface).map(([k, v]) => [k, resolveRef(v, `themes.${name}.surface.${k}`)]));
  const vars = {
    'color-bg': s.bg,
    'color-surface': s.surface,
    'color-surface-raised': s.raised,
    'color-surface-sunken': s.sunken ?? s.bg,
    'color-surface-translucent': s.translucent ?? s.surface,
    'color-text': s.text,
    'color-text-muted': s.textMuted,
    'color-text-disabled': s.textDisabled,
    'color-border': s.border,
    'color-border-strong': s.borderStrong,
    'color-focus-ring': s.focusRing,
    'color-overlay': s.overlay,
  };
  const intents = {};
  for (const [intent, def] of Object.entries(t.intents)) {
    const base = resolveRef(def.base, `themes.${name}.intents.${intent}.base`).toUpperCase();
    const on = resolveRef(def.on, `themes.${name}.intents.${intent}.on`).toUpperCase();
    const dir = isDark ? 1 : -1;
    const subtle = mix(base, s.surface, isDark ? 0.16 : 0.1);
    let text = base;
    for (let i = 0; i < 30 && Math.min(contrast(text, s.surface), contrast(text, subtle), contrast(text, s.bg)) < 4.6; i++)
      text = shiftLightness(text, dir * 0.02);
    const v = {
      [`color-${intent}`]: base,
      [`color-${intent}-hover`]: shiftLightness(base, dir * 0.06),
      [`color-${intent}-active`]: shiftLightness(base, dir * 0.11),
      [`color-${intent}-subtle`]: subtle,
      [`color-${intent}-subtle-hover`]: mix(base, s.surface, isDark ? 0.24 : 0.16),
      [`color-${intent}-border`]: mix(base, s.surface, 0.4),
      [`color-${intent}-text`]: text,
      [`color-on-${intent}`]: on,
      [`glow-${intent}`]: t.glow ? `0 0 0 1px ${base}66, 0 0 14px ${base}59` : 'none',
    };
    Object.assign(vars, v);
    intents[intent] = v;
    check(name, `on-${intent} / ${intent}`, on, base, 4.5);
    check(name, `on-${intent} / ${intent}-hover`, on, v[`color-${intent}-hover`], 4.5);
    check(name, `${intent}-text / surface`, text, s.surface, 4.5);
    check(name, `${intent}-text / ${intent}-subtle`, text, v[`color-${intent}-subtle`], 4.5);
  }
  vars['color-link'] = s.link ?? vars['color-primary-text'];
  for (const bg of ['bg', 'surface', 'raised']) {
    check(name, `text / ${bg}`, s.text, s[bg], 4.5);
    check(name, `textMuted / ${bg}`, s.textMuted, s[bg], 4.5);
    check(name, `link / ${bg}`, vars['color-link'], s[bg], 4.5);
  }
  check(name, 'borderStrong / surface', s.borderStrong, s.surface, 3);
  check(name, 'focusRing / bg', s.focusRing, s.bg, 3);
  check(name, 'focusRing / surface', s.focusRing, s.surface, 3);
  themes[name] = { colorScheme: t.colorScheme ?? 'light', default: !!t.default, vars, surface: s, intents };
}

if (errors.length) {
  console.error('\n✖ Contrast check failed (WCAG 2.2 AA):\n  ' + errors.join('\n  ') + '\n');
  console.error('Fix the colours in gfk.config.json and rebuild.\n');
  process.exit(1);
}

// ---------- 3. static scales ----------
const px = (n) => `${n}px`;
const rem = (n) => `${+(n / 16).toFixed(4)}rem`;
const ty = config.typography;
const quote = (f) => (/\s/.test(f) ? `"${f}"` : f);
const statics = {
  'font-family-sans': [ty.fontFamily, ...ty.fallback].map(quote).join(', '),
  'font-family-mono': [ty.monoFamily, ...(ty.monoFallback ?? ['monospace'])].map(quote).join(', '),
  'font-size-root-px': px(ty.baseSizePx),
};
for (const [k, w] of Object.entries(ty.weights)) statics[`font-weight-${k}`] = String(w);
for (const [k, [size, lh]] of Object.entries(ty.sizes)) {
  statics[`font-size-${k}`] = rem(size);
  statics[`line-height-${k}`] = rem(lh);
}
for (const [k, v] of Object.entries(config.space)) statics[`space-${k}`] = v === 0 ? '0' : rem(v);
for (const [k, v] of Object.entries(config.shape.radius)) statics[`radius-${k}`] = v === 0 ? '0' : px(v);
statics['radius-control'] = config.shape.buttonShape === 'pill' ? px(9999) : px(config.shape.radius.md);
statics['border-width'] = '1px';
statics['border-width-thick'] = '2px';
for (const [k, v] of Object.entries(config.density.controlHeights)) statics[`control-height-${k}`] = px(v);
for (const [k, v] of Object.entries(config.iconSizes ?? {})) statics[`icon-size-${k}`] = px(v);
for (const [k, v] of Object.entries(config.zIndex ?? {})) statics[`z-${k}`] = String(v);
statics['duration-fast'] = `${config.motion.fast}ms`;
statics['duration-normal'] = `${config.motion.normal}ms`;
statics['duration-slow'] = `${config.motion.slow}ms`;
statics['ease-standard'] = config.motion.easing;
statics['blur-translucent'] = px(config.effects?.translucentBlurPx ?? 20);
const layout = config.layout ?? {};
statics['nav-rail-width'] = px(layout.navRailWidth ?? 88);
statics['app-bar-height'] = px(layout.appBarHeight ?? 56);
statics['bottom-nav-height'] = px(layout.bottomNavHeight ?? 64);
for (const [k, v] of Object.entries(config.brand)) statics[`brand-${k}`] = v.toUpperCase();
for (const [name, scale] of Object.entries(palettes)) for (const [step, hex] of Object.entries(scale)) statics[`${name}-${step}`] = hex;

const shadows = {
  light: {
    'shadow-xs': '0 1px 2px rgba(0, 0, 0, 0.05)',
    'shadow-sm': '0 1px 3px rgba(0, 0, 0, 0.06), 0 1px 2px rgba(0, 0, 0, 0.04)',
    'shadow-md': '0 4px 16px rgba(0, 0, 0, 0.06), 0 1px 3px rgba(0, 0, 0, 0.04)',
    'shadow-lg': '0 12px 32px rgba(0, 0, 0, 0.08), 0 2px 6px rgba(0, 0, 0, 0.04)',
    'shadow-xl': '0 24px 64px rgba(0, 0, 0, 0.12), 0 4px 12px rgba(0, 0, 0, 0.05)',
  },
  dark: {
    'shadow-xs': '0 0 0 1px rgba(255, 255, 255, 0.04)',
    'shadow-sm': '0 0 0 1px rgba(255, 255, 255, 0.06), 0 1px 3px rgba(0, 0, 0, 0.5)',
    'shadow-md': '0 0 0 1px rgba(255, 255, 255, 0.06), 0 6px 20px rgba(0, 0, 0, 0.5)',
    'shadow-lg': '0 0 0 1px rgba(255, 255, 255, 0.07), 0 14px 36px rgba(0, 0, 0, 0.55)',
    'shadow-xl': '0 0 0 1px rgba(255, 255, 255, 0.08), 0 28px 70px rgba(0, 0, 0, 0.6)',
  },
};

// ---------- 4. write CSS ----------
const themeEntries = (t) => [...Object.entries(t.vars), ...Object.entries(shadows[t.colorScheme] ?? shadows.light)];
const pad = (n) => ' '.repeat(n);
const rule = (selector, entries, depth) =>
  `${pad(depth)}${selector} {\n${entries.map(([k, v]) => `${pad(depth + 2)}${k.startsWith('color-scheme') ? '' : P}${k}: ${v};`).join('\n')}\n${pad(depth)}}\n`;

const defaultTheme = Object.entries(themes).find(([, t]) => t.default)?.[0] ?? 'light';
const d = config.density;
let css = `/* GENERATED by scripts/build-tokens.mjs from gfk.config.json – do not edit. */\n@layer gfk.tokens {\n`;
css += rule(':root', Object.entries(statics), 2);
for (const [name, t] of Object.entries(themes)) {
  const sel = name === defaultTheme ? `:root,\n  [data-gfk-theme="${name}"]` : `[data-gfk-theme="${name}"]`;
  css += '\n' + rule(sel, [['color-scheme', t.colorScheme], ...themeEntries(t)], 2);
}
if (themes.dark) {
  css += `\n  /* data-gfk-theme="system" follows the operating system */\n  @media (prefers-color-scheme: dark) {\n`;
  css += rule('[data-gfk-theme="system"]', [['color-scheme', 'dark'], ...themeEntries(themes.dark)], 4);
  css += `  }\n`;
}
css += '\n' + rule('[data-gfk-density="compact"]', Object.entries(d.controlHeights).map(([k, v]) => [`control-height-${k}`, px(v + d.compactDelta)]), 2);
css += `}\n`;

const out = (p, content) => {
  const f = resolve(root, p);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, content);
};
out('dist/css/tokens.css', css);

// ---------- 5. Sass, JSON, TS ----------
const sassMap = (name, obj, unit = '') =>
  `$${name}: (\n${Object.entries(obj).map(([k, v]) => `  '${k}': ${v}${unit},`).join('\n')}\n) !default;\n`;
out(
  'src/generated/_tokens.scss',
  `// GENERATED from gfk.config.json – do not edit.\n` +
    sassMap('gfk-breakpoints', config.breakpoints, 'px') +
    sassMap('gfk-control-heights', config.density.controlHeights, 'px') +
    `$gfk-intents: (${Object.keys(themes[defaultTheme].intents).map((i) => `'${i}'`).join(', ')}) !default;\n` +
    `$gfk-button-shape: '${config.shape.buttonShape}' !default;\n` +
    `$gfk-mobile-breakpoint: '${layout.mobileBreakpoint ?? 'md'}' !default;\n`,
);

const json = {
  defaultTheme,
  brand: config.brand,
  palettes,
  themes: Object.fromEntries(
    Object.entries(themes).map(([n, t]) => [n, { colorScheme: t.colorScheme, vars: Object.fromEntries(themeEntries(t)) }]),
  ),
  statics,
  breakpoints: config.breakpoints,
};
out('dist/tokens/tokens.json', JSON.stringify(json, null, 2) + '\n');
out(
  'dist/tokens/index.js',
  `// GENERATED – do not edit.\nexport const tokens = ${JSON.stringify(json, null, 2)};\nexport const themeNames = ${JSON.stringify(Object.keys(themes))};\nexport const intents = ${JSON.stringify(Object.keys(themes[defaultTheme].intents))};\nexport default tokens;\n`,
);
out(
  'dist/tokens/index.d.ts',
  `// GENERATED – do not edit.\nexport type GfkThemeName = ${Object.keys(themes).map((t) => `'${t}'`).join(' | ')};\n` +
    `export type GfkIntentName = ${Object.keys(themes[defaultTheme].intents).map((t) => `'${t}'`).join(' | ')};\n` +
    `export interface GfkTokens {\n  defaultTheme: GfkThemeName;\n  brand: Record<string, string>;\n  palettes: Record<string, Record<string, string>>;\n  themes: Record<GfkThemeName, { colorScheme: 'light' | 'dark'; vars: Record<string, string> }>;\n  statics: Record<string, string>;\n  breakpoints: Record<string, number>;\n}\n` +
    `export declare const tokens: GfkTokens;\nexport declare const themeNames: GfkThemeName[];\nexport declare const intents: GfkIntentName[];\nexport default tokens;\n`,
);

const count = Object.keys(statics).length + Object.values(themes).reduce((n, t) => n + Object.keys(t.vars).length, 0);
console.log(`✔ tokens built: ${Object.keys(themes).length} themes, ${Object.keys(palettes).length} palettes, ${count} values, contrast AA passed`);
