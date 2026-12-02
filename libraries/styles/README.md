# @gic-forge-kit/styles

The GIC Forge Kit CSS framework: design tokens, light and dark themes, Noto Sans typography (14px base), component styles and a few utilities. It needs no Angular and no JavaScript. The Angular components in `@gic-forge-kit/ngx` use exactly these classes, so a CSS-only page looks the same.

## Install

```bash
npm install @gic-forge-kit/styles
```

The only dependency is `@fontsource/noto-sans` (font files, no JavaScript).

## Use it

### With a bundler (Vite, webpack, Angular CLI, …)

```css
@import '@gic-forge-kit/styles/fonts.css';   /* Noto Sans 400–700, self-hosted */
@import '@gic-forge-kit/styles/gfk.css';
```

Angular CLI: add both to `styles` in `angular.json`.

### Plain HTML, no bundler

`fonts.css` imports `@fontsource/...` by package name, which only a bundler can resolve. Without a bundler, link the font files directly, or use the Google Fonts CDN:

```html
<!-- self-hosted -->
<link rel="stylesheet" href="node_modules/@fontsource/noto-sans/400.css">
<link rel="stylesheet" href="node_modules/@fontsource/noto-sans/500.css">
<link rel="stylesheet" href="node_modules/@fontsource/noto-sans/600.css">
<link rel="stylesheet" href="node_modules/@fontsource/noto-sans/700.css">
<!-- or: <link rel="stylesheet" href="node_modules/@gic-forge-kit/styles/dist/fonts/fonts-google-cdn.css"> -->
<link rel="stylesheet" href="node_modules/@gic-forge-kit/styles/dist/css/gfk.min.css">
```

### Themes

Set the theme on `<html>`; no JavaScript is needed:

```html
<html data-gfk-theme="light">   <!-- light (default) | dark | system -->
<html data-gfk-density="compact">
```

A theme toggle that remembers the choice is in `@gic-forge-kit/js-utils` (optional).

```html
<button class="gfk-btn gfk-btn--primary">Save</button>
<a class="gfk-link" href="/help">Help</a>
```

## Pick only what you need

| Import | Contains |
|---|---|
| `gfk.css` / `gfk.min.css` | everything below |
| `tokens.css` | CSS custom properties (`--gfk-*`) and themes |
| `base.css` | reset and typography |
| `components/{button,display,feedback,forms,navigation,overlays,table}.css` | component styles |
| `utilities.css` | spacing, layout and text helpers |
| `tokens` (JS/TS), `tokens.json` | token values for scripts and charts |
| `scss/*` | Sass mixins and breakpoints: `@use '@gic-forge-kit/styles/scss/mixins' as gfk;` |

Everything sits in `@layer gfk.*`, so your own CSS always wins without `!important`.

## Change colours, fonts or sizes

All values come from `gfk.config.json`. In the monorepo, edit it and run `rush build`; the build fails if any colour pair drops below WCAG AA. To try a value in an app, override the variable, e.g. `:root { --gfk-color-primary: #004C99; }`.

Full docs: the `gic-forge-kit-docs` Storybook (Styles (CSS) section), and `docs/04-library-styles.md` in the monorepo.
