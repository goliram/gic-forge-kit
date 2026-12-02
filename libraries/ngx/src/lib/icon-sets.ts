import { EnvironmentProviders, InjectionToken, makeEnvironmentProviders } from '@angular/core';

/** An icon source. `resolve` returns SVG markup (sync or async), or null when unknown. */
export interface GfkIconSet {
  readonly namespace: string;
  resolve(name: string): string | Promise<string | null> | null | undefined;
}

export type GfkIconFeature =
  | { kind: 'set'; set: GfkIconSet }
  | { kind: 'aliases'; aliases: Record<string, string> }
  | { kind: 'default'; namespace: string };

export const GFK_ICON_FEATURES = new InjectionToken<GfkIconFeature[]>('GFK_ICON_FEATURES');

/**
 * Registers icon sets. Several sets can be active at once; address them as `namespace:name`.
 * @example provideGfkIcons(withMaterialSymbols(), withClarityIcons([userIcon]), withIconAliases({ 'gfk:close': 'clarity:times' }))
 */
export function provideGfkIcons(...features: GfkIconFeature[]): EnvironmentProviders {
  return makeEnvironmentProviders(features.map((f) => ({ provide: GFK_ICON_FEATURES, useValue: f, multi: true })));
}

const fetchSvg = async (url: string): Promise<string | null> => {
  if (typeof fetch !== 'function') return null;
  try {
    const res = await fetch(url);
    return res.ok ? await res.text() : null;
  } catch {
    return null;
  }
};

export interface MaterialSymbolsOptions {
  /** Icon style folder of `@material-symbols/svg-400`. Default `outlined`. */
  style?: 'outlined' | 'rounded' | 'sharp';
  /** Use the filled variants. Default `false`. */
  fill?: boolean;
  /** Where the SVG files are served (relative to <base href>, so sub-path deployments work). Default `assets/gfk-icons/material`. */
  baseUrl?: string;
  /** Make this the default set for un-prefixed names. Default `true`. */
  default?: boolean;
}

/**
 * Google Material Symbols (Apache-2.0) as SVG files, loaded on demand.
 * angular.json assets: `{ "glob": "**\/*.svg", "input": "node_modules/@material-symbols/svg-400/outlined", "output": "assets/gfk-icons/material/outlined" }`
 */
export function withMaterialSymbols(options: MaterialSymbolsOptions = {}): GfkIconFeature {
  const { style = 'outlined', fill = false, baseUrl = 'assets/gfk-icons/material' } = options;
  return {
    kind: 'set',
    set: {
      namespace: 'material',
      resolve: (name) => {
        const filled = fill || name.endsWith('-fill');
        const base = name.replace(/-fill$/, '');
        return fetchSvg(`${baseUrl.replace(/\/$/, '')}/${style}/${base}${filled ? '-fill' : ''}.svg`);
      },
    },
  };
}

/** Any folder of SVG files. @example withSvgIconSet('app', { url: (n) => `/assets/icons/${n}.svg` }) */
export function withSvgIconSet(namespace: string, options: { url: (name: string) => string }): GfkIconFeature {
  return { kind: 'set', set: { namespace, resolve: (name) => fetchSvg(options.url(name)) } };
}

/** Inline SVG strings (bundled; good for icons needed at first paint). */
export function withIconLiterals(namespace: string, icons: Record<string, string>): GfkIconFeature {
  return { kind: 'set', set: { namespace, resolve: (name) => icons[name] ?? null } };
}

/** Shape tuple as exported by `@cds/core/icon/shapes/*` (e.g. `userIcon`). */
export type ClarityShapeLike = readonly [string, string | Record<string, string>];

/**
 * Clarity icons. Pass only the shapes you use, e.g. `import { userIcon } from '@cds/core/icon/shapes/user.js'`.
 * No dependency on Clarity itself; the shape data is wrapped in an SVG with Clarity's 36×36 viewBox.
 */
export function withClarityIcons(shapes: readonly ClarityShapeLike[], namespace = 'clarity'): GfkIconFeature {
  const map = new Map<string, string>();
  for (const [name, shape] of shapes) {
    const raw = typeof shape === 'string' ? shape : (shape['outline'] ?? Object.values(shape)[0] ?? '');
    map.set(name, raw.trim().startsWith('<svg') ? raw : `<svg viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg">${raw}</svg>`);
  }
  return { kind: 'set', set: { namespace, resolve: (name) => map.get(name) ?? null } };
}

/** Re-point names, e.g. the internal `gfk:*` aliases, to another set. */
export function withIconAliases(aliases: Record<string, string>): GfkIconFeature {
  return { kind: 'aliases', aliases };
}

/** Namespace used for names without a prefix. Default `material`. */
export function withDefaultIconSet(namespace: string): GfkIconFeature {
  return { kind: 'default', namespace };
}
