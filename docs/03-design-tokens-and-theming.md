# 03 – Design tokens & theming

Everything visual is a token. Components never contain raw hex values, pixel font sizes, or magic spacing.

## Token tiers

| Tier | Example | Who uses it |
|---|---|---|
| **1. Primitive** (raw palette & scales) | `--gfk-blue-600`, `--gfk-space-4` | Only tier-2 tokens. Never components. |
| **2. Semantic** (meaning) | `--gfk-color-primary`, `--gfk-color-text`, `--gfk-color-border` | Components and app code |
| **3. Component** (optional overrides) | `--gfk-btn-height-md`, `--gfk-btn-radius` | One component; default to semantic tokens |

Themes (light, dark, brand variants) only re-map **tier 2**. That is what makes theming cheap.

Source format: JSON in the W3C **Design Tokens (DTCG)** format under `libraries/styles/tokens/`, built by **Style Dictionary 5** into:
- `dist/css/tokens.css` – custom properties on `:root` and theme selectors
- `dist/scss/_tokens.scss` – Sass variables/maps (for media queries, where custom properties cannot be used)
- `dist/tokens/index.js` + `.d.ts` – typed values for TS
- `dist/tokens/tokens.json` – for Figma sync / other tools

## Typography

**Font family: Noto Sans** (Google Fonts, SIL Open Font License).

Loading: **self-host by default** through `@fontsource/noto-sans` (an npm package, so it comes through Nexus and works on networks that block `fonts.googleapis.com`). `@gic-forge-kit/styles/fonts.css` imports weights 400, 500, 600, 700 (latin + latin-ext) with `font-display: swap`. An opt-in `@gic-forge-kit/styles/fonts-google-cdn.css` uses the Google Fonts CDN for teams that prefer it.

Fallback stack:
```css
--gfk-font-family-sans: "Noto Sans", system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
--gfk-font-family-mono: "Noto Sans Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
```

**Base size: 14px.** Implemented as `--gfk-font-size-base: 0.875rem` and applied on `body`.
We do **not** set `html { font-size: 14px }`: that would override the user's browser font setting (accessibility) and shrink every third-party `rem` value in consuming apps. All sizes are in `rem` so browser zoom/font settings still work.

| Token | rem | px @16 root | Line height | Use |
|---|---|---|---|---|
| `--gfk-font-size-2xs` | 0.6875 | 11 | 1rem | Micro labels (sparingly) |
| `--gfk-font-size-xs` | 0.75 | 12 | 1rem | Captions, helper text |
| `--gfk-font-size-sm` | 0.8125 | 13 | 1.125rem | Dense tables, small buttons |
| **`--gfk-font-size-base`** | **0.875** | **14** | **1.25rem (20px)** | **Body, inputs, buttons (md)** |
| `--gfk-font-size-md` | 1 | 16 | 1.5rem | Lead text, large buttons |
| `--gfk-font-size-lg` | 1.125 | 18 | 1.625rem | H5 |
| `--gfk-font-size-xl` | 1.25 | 20 | 1.75rem | H4 |
| `--gfk-font-size-2xl` | 1.5 | 24 | 2rem | H3 |
| `--gfk-font-size-3xl` | 1.875 | 30 | 2.375rem | H2 |
| `--gfk-font-size-4xl` | 2.25 | 36 | 2.75rem | H1 / page title |

Weights: `--gfk-font-weight-regular: 400`, `-medium: 500`, `-semibold: 600`, `-bold: 700`. Buttons and labels use 500; headings 600.

## Color

### Primitive palettes (placeholders until brand values arrive – Q2)
Each palette has 11 steps: `50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950`.

| Palette | Role it backs | Placeholder 600 |
|---|---|---|
| `brand` | primary | `#1F4E9E` (replace with GIC brand) |
| `accent` | secondary | `#0E7C86` |
| `green` | success | `#15803D` |
| `amber` | warning | `#B45309` |
| `red` | danger | `#C62828` |
| `sky` | info | `#0369A1` |
| `gray` | neutral, text, borders, surfaces | `#4B5563` |

Generate the steps with OKLCH so lightness is even across hues (Style Dictionary transform or a one-off script); then hand-tune.

### Semantic color tokens (the API components use)

For each **intent** `primary | secondary | success | warning | danger | info | neutral`:

| Token | Meaning | Light theme maps to |
|---|---|---|
| `--gfk-color-{intent}` | Solid fill | palette-600 |
| `--gfk-color-{intent}-hover` | Hover fill | palette-700 |
| `--gfk-color-{intent}-active` | Pressed fill | palette-800 |
| `--gfk-color-{intent}-subtle` | Tinted background | palette-50 |
| `--gfk-color-{intent}-subtle-hover` | | palette-100 |
| `--gfk-color-{intent}-border` | Outline / border | palette-300 |
| `--gfk-color-{intent}-text` | Text in that intent on default surface | palette-700 |
| `--gfk-color-on-{intent}` | Text/icon on the solid fill | white (or 950 for warning) |

Surfaces and text:

| Token | Light | Dark |
|---|---|---|
| `--gfk-color-bg` (page) | gray-50 | gray-950 |
| `--gfk-color-surface` (cards, inputs) | white | gray-900 |
| `--gfk-color-surface-raised` (menus, dialogs) | white | gray-800 |
| `--gfk-color-text` | gray-900 | gray-50 |
| `--gfk-color-text-muted` | gray-600 | gray-400 |
| `--gfk-color-text-disabled` | gray-400 | gray-600 |
| `--gfk-color-border` | gray-300 | gray-700 |
| `--gfk-color-border-strong` | gray-500 | gray-500 |
| `--gfk-color-focus-ring` | brand-500 | brand-400 |
| `--gfk-color-overlay` (backdrop) | gray-950 / 50% | black / 60% |

**Contrast rule (enforced by a test in Phase 1):** every text token on every surface token, and every `on-{intent}` on `{intent}`, must meet WCAG 2.2 AA (4.5:1 for text, 3:1 for borders of inputs and focus rings). The test uses `contrastRatio()` from `js-utils` against the built token JSON and fails the build otherwise.

## Spacing, size, shape, depth, motion

| Scale | Tokens |
|---|---|
| Spacing (4px grid) | `--gfk-space-0` 0, `-0-5` 2px, `-1` 4px, `-2` 8px, `-3` 12px, `-4` 16px, `-5` 20px, `-6` 24px, `-8` 32px, `-10` 40px, `-12` 48px, `-16` 64px |
| Radius | `--gfk-radius-none` 0, `-sm` 2px, `-md` 4px (default), `-lg` 8px, `-xl` 12px, `-full` 9999px |
| Border width | `--gfk-border-width` 1px, `-thick` 2px |
| Shadow | `--gfk-shadow-xs/sm/md/lg/xl` (dark theme uses lighter borders instead of heavier shadows) |
| Z-index | `--gfk-z-dropdown` 1000, `-sticky` 1100, `-overlay` 1200, `-modal` 1300, `-popover` 1400, `-toast` 1500, `-tooltip` 1600 |
| Motion | `--gfk-duration-fast` 100ms, `-normal` 200ms, `-slow` 300ms; `--gfk-ease-standard`, `-emphasized`; all disabled under `prefers-reduced-motion` |
| Breakpoints (SCSS only) | sm 576, md 768, lg 1024, xl 1280, 2xl 1536 |
| Control heights | `--gfk-control-height-sm` 28px, `-md` 36px, `-lg` 44px |

## Themes

```html
<html data-gfk-theme="light">   <!-- or "dark", or absent = follow OS -->
<html data-gfk-density="compact">
```

- `:root` holds light values; `[data-gfk-theme="dark"]` and `@media (prefers-color-scheme: dark) { :root:not([data-gfk-theme="light"]) }` hold dark values.
- **Density** `comfortable` (default) / `compact` changes control heights (-4px), spacing in tables/lists, not font size.
- **Brand themes**: an app may add `[data-gfk-theme="brand-x"]` that overrides only `--gfk-color-primary*` / `--gfk-color-secondary*`. Doc example + Storybook theme switcher included.
- Runtime switching: `setTheme()` in `js-utils`, wrapped by `GfkThemeService` (signal-based) in `ngx`; persisted in `localStorage`, applied before first paint by a tiny inline script snippet documented in the starter.

## Button standard (applies to every button-like control)

### Variants × intents
| Variant | Look | Typical use |
|---|---|---|
| `solid` | Filled `--gfk-color-{intent}`, text `on-{intent}` | The one main action in a view |
| `outline` | Transparent, border `{intent}-border`, text `{intent}-text` | Secondary actions |
| `soft` | Fill `{intent}-subtle`, text `{intent}-text` | Low-emphasis actions in dense UIs, filters |
| `ghost` | Transparent, text `{intent}-text`, subtle fill on hover | Toolbar, table row actions |
| `link` | Looks like a link, no padding | Inline actions in text |

Intents: `primary` (default), `secondary`, `success`, `warning`, `danger`, `neutral`. `info` is for messages, not buttons.

Usage rules (in docs):
- At most **one `solid primary`** per view/section.
- Destructive actions use `danger`; the confirm button in a destructive dialog is `solid danger`.
- Button order in dialogs and forms: primary action **last** (right) on desktop. Cancel = `outline neutral`.

### Sizes
| Size | Height | Padding x | Font | Icon |
|---|---|---|---|---|
| `sm` | 28px | 12px | 13px (sm) | 16px |
| `md` (default) | 36px | 16px | 14px (base) | 18px |
| `lg` | 44px | 20px | 16px (md) | 20px |

Icon-only buttons are square at the same heights and **require** `aria-label`.

### States
| State | Rule |
|---|---|
| Hover | `-hover` token; no layout shift |
| Active/pressed | `-active` token |
| Focus | `:focus-visible` only: 2px `--gfk-color-focus-ring` outline, 2px offset. Never removed. |
| Disabled | `aria-disabled="true"` preferred over `disabled` when the button must stay focusable for a tooltip; colors from `--gfk-color-text-disabled` + `--gfk-color-neutral-subtle`; no hover |
| Loading | Spinner replaces leading icon, label kept for width, `aria-busy="true"`, clicks ignored |
| Toggle | `aria-pressed` + selected styling (for `gfk-button-toggle`) |

CSS API (from `styles`):
```html
<button class="gfk-btn gfk-btn--solid gfk-btn--primary gfk-btn--md">Save</button>
```
Angular API (from `ngx`):
```html
<button gfkButton variant="solid" intent="primary" size="md" [loading]="saving()">Save</button>
<a gfkButton variant="link" routerLink="/help">Help</a>
```
(Attribute selectors on native `button`/`a` keep native semantics and keyboard behaviour.)
