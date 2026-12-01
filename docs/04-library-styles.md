# 04 – @gic-forge-kit/styles

The CSS framework. Usable on its own (plain HTML, server-rendered pages) and the visual layer for `ngx`.

## Folder structure

```
libraries/styles/
├── gfk.config.json             # THE single source: brand, palettes, themes, type, shape (doc 03)
├── gfk.config.schema.json      # VS Code autocomplete + validation
├── scripts/build-tokens.mjs    # config → tokens + contrast check;  scripts/build-css.mjs → dist/css
├── test/                       # node:test checks on the generated tokens
├── style-dictionary.config.mjs
├── src/
│   ├── gfk.scss                # full bundle entry
│   ├── _layers.scss            # @layer order declaration
│   ├── base/                   # reset, root, typography, focus, reduced-motion
│   ├── generated/_tokens.scss  # GENERATED (git-ignored): breakpoints, intents, control heights
│   ├── components/             # _button, _display, _forms, _feedback, _overlays, _navigation, _table
│   ├── utilities/              # spacing, display/flex/grid, text, visually-hidden
│   └── mixins/                 # breakpoints, focus-ring, truncate, (public SCSS API)
├── fonts/fonts.css, fonts-google-cdn.css
└── package.json
```

## Cascade layers

```css
@layer gfk.reset, gfk.tokens, gfk.base, gfk.components, gfk.utilities;
```
Everything we ship is inside a `gfk.*` layer. Unlayered app CSS therefore **always wins** without `!important` – teams can override safely. Utilities are last so `class="gfk-btn gfk-mt-4"` works.

## Naming (BEM-ish, prefixed)

- Block: `.gfk-btn`, element: `.gfk-btn__icon`, modifier: `.gfk-btn--primary`.
- State via ARIA/attributes where possible: `[aria-disabled="true"]`, `[aria-invalid="true"]`, `[aria-expanded="true"]`, `[data-loading]`. Avoid `.is-*` classes so the visual state cannot drift from the accessible state.
- Utilities: `.gfk-{property}-{value}`: `gfk-p-4`, `gfk-mt-2`, `gfk-gap-3`, `gfk-flex`, `gfk-text-muted`, `gfk-sr-only`. Keep the set **small** (spacing, display, flex/grid basics, text color/size/weight, visually-hidden). This is not Tailwind; layouts belong in app CSS.

## Package exports

```jsonc
{
  "name": "@gic-forge-kit/styles",
  "sideEffects": ["*.css"],
  "exports": {
    "./gfk.css":               "./dist/css/gfk.css",          // everything
    "./gfk.min.css":           "./dist/css/gfk.min.css",
    "./tokens.css":            "./dist/css/tokens.css",       // tokens + themes only
    "./base.css":              "./dist/css/base.css",
    "./components/*.css":      "./dist/css/components/*.css", // per-component
    "./utilities.css":         "./dist/css/utilities.css",
    "./fonts.css":             "./dist/fonts/fonts.css",
    "./fonts-google-cdn.css":  "./dist/fonts/fonts-google-cdn.css",
    "./scss/*":                "./src/*",                     // mixins, breakpoints for Sass users
    "./tokens":                { "types": "./dist/tokens/index.d.ts", "default": "./dist/tokens/index.js" },
    "./tokens.json":           "./dist/tokens/tokens.json"
  }
}
```
`@fontsource/noto-sans` is a **dependency** (it holds the font files). That is the only runtime dependency and it is CSS/font files only.

## Tooling
- **Stylelint** with `stylelint-config-standard-scss` + custom rules: no hex/rgb anywhere in `src/` (colours only via tokens), class names must start with `gfk-`, no `!important` except in utilities, no IDs.
- **Lightning CSS** for minify/prefix (browserslist = Angular's supported browsers).
- **Visual regression**: Storybook test-runner screenshots (or Playwright) for each component in light/dark – added in Phase 7.

## Browser support
Same as Angular 22's default browserslist (last 2 versions of evergreen browsers, Safari last 2 majors). We rely on: custom properties, `@layer`, `:focus-visible`, `:has()` (progressive only), logical properties (`margin-inline`, for RTL readiness).
