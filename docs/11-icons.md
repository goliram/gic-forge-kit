# 11 – Icons

## Decision
- **Default set: Google Material Symbols** as individual SVG files from `@material-symbols/svg-400` (Apache-2.0, free, via JFrog). Styles: `outlined` (default), `rounded`, `sharp`, each with filled variants.
- **Pluggable**: any other SVG set can be registered next to it (e.g. **Clarity icons** from `@cds/core/icon/shapes/*`, MIT, or the app's own SVGs). Several sets can be active at once, addressed by a namespace.
- Icons are inline `<svg>` with `fill="currentColor"`, so they take the text colour and work in both themes.

## Usage

```ts
// app.config.ts
import { provideGfkIcons, withMaterialSymbols, withSvgIconSet, withIconLiterals } from '@gic-forge-kit/ngx/icon';
import { withClarityIcons } from '@gic-forge-kit/ngx/icon/clarity';     // optional adapter entry point
import { userIcon, cogIcon } from '@cds/core/icon/shapes/…';            // only the shapes you use

provideGfkIcons(
  withMaterialSymbols({ style: 'outlined', fill: false }),   // default namespace "material"
  withClarityIcons([userIcon, cogIcon]),                     // namespace "clarity"
  withSvgIconSet('app', { url: name => `/assets/icons/${name}.svg` }),
  withIconLiterals('app', { logo: '<svg …>…</svg>' }),       // tiny inline icons
)
```
```html
<gfk-icon name="home" />                 <!-- default set (material) -->
<gfk-icon name="clarity:user" />
<gfk-icon name="app:logo" size="lg" label="GIC" />   <!-- label → role="img" + aria-label; otherwise aria-hidden -->
<button gfkButton><gfk-icon gfkIconStart name="add" />New</button>
```

## Architecture

```ts
export interface GfkIconSet {
  readonly namespace: string;                              // 'material', 'clarity', 'app'
  resolve(name: string): string | Promise<string> | null;  // returns SVG markup
}
```
- `GfkIconRegistry` holds sets, caches resolved SVGs, de-duplicates in-flight requests, and runs every SVG through `sanitizeSvg()` from `js-utils` (removes `<script>`, `on*` attributes, `foreignObject`, external `href`s) before it is inserted.
- **Two ways to load Material Symbols**, both supported:
  1. **On demand (default)** – the starter's `angular.json` copies the package's SVG folder to `assets/gfk-icons/material/outlined/` (fetched relative to `<base href>`, so sub-path deployments work) (assets glob); icons are fetched once with `HttpClient` and cached. Zero bundle cost, works for any icon name.
  2. **Bundled** – for icons needed at first paint: `angular.json` `"loader": { ".svg": "text" }`, then `import home from '@material-symbols/svg-400/outlined/home.svg'` and `withIconLiterals('material', { home })`.
- **Adapters** live in secondary entry points (`@gic-forge-kit/ngx/icon/clarity`) so apps that don't use Clarity never install it; `@cds/core` is an *optional* peer dependency.

## Internal icon aliases
Components never hard-code an icon name. They use aliases (`gfk:close`, `gfk:check`, `gfk:chevron-down`, `gfk:chevron-right`, `gfk:error`, `gfk:warning`, `gfk:info`, `gfk:success`, `gfk:search`, `gfk:calendar`, `gfk:menu`, `gfk:more`, …) that map to the default set. An app switching to Clarity can remap them in one place:
```ts
provideGfkIcons(withClarityIcons([...]), withIconAliases({ 'gfk:close': 'clarity:times' }))
```

## CSS-only users
`@gic-forge-kit/styles` embeds the handful of glyphs CSS needs (checkbox tick, select chevron, radio dot) as `mask-image` data-URIs generated at build time from Material Symbols, so plain-HTML forms look right without JavaScript.

## Sizes
`--gfk-icon-size-xs` 14, `-sm` 16, `-md` 20 (default), `-lg` 24, `-xl` 32. Buttons pick the matching size automatically.
