# 03 – Design tokens & theming

Everything visual is a token, and **every token comes from one file**:

> **`libraries/styles/gfk.config.json`** – the only file you edit to change brand colours, intents, themes, font, base size, radius or density.

`rushx build` in `libraries/styles` turns it into CSS custom properties, SCSS, TypeScript and JSON. Components never contain raw hex values, pixel font sizes or magic spacing.

```
gfk.config.json ──► libraries/styles/scripts/build-tokens.mjs   (zero dependencies, ADR-0009)
                     • expands seeds into 50–950 scales (OKLCH)
                     • derives hover/active/subtle/border/text per intent
                     • fails the build on any WCAG AA contrast miss
                                                  │
              ┌───────────────┬───────────────────┼────────────────┐
              ▼               ▼                   ▼                ▼
      dist/css/tokens.css  dist/scss/_tokens  dist/tokens/index.js  dist/tokens/tokens.json
      (:root + themes)     (src/generated)    (+ .d.ts)             (Figma / docs swatches)
```

## Design direction

| Theme | Feel | Key traits |
|---|---|---|
| **Light (default)** | Apple-style: calm, airy, content-first | Off-white page (`#F5F5F7`), white cards, near-black text (`#1D1D1F`), hairline borders, soft large-radius shadows, translucent blurred top bars, restrained colour – blue for actions, brand red only for brand moments |
| **Dark (opt-in)** | Neon accents, eye-comfort | Never pure black: deep blue-slate page (`#0E1116`), lifted surfaces, off-white text (`#E6EDF3`, not `#FFF`), neon but slightly softened accents (blue, mint, amber, cyan, brand red, violet), solid neon fills use **dark text** for readability, no heavy glows on text |

Both themes are checked automatically: every text/surface pair and every fill/on-fill pair must meet **WCAG 2.2 AA** (4.5:1 text, 3:1 control borders and focus ring), or the token build fails.

## The config file

`libraries/styles/gfk.config.json` (validated by `gfk.config.schema.json`, so VS Code gives autocomplete and errors):

```jsonc
{
  "$schema": "./gfk.config.schema.json",

  // 1. Brand – org colours. Change here, everything regenerates.
  "brand": {
    "red":   "#CC0000",
    "black": "#000000",
    "slate": "#64748B"
  },

  // 2. Palettes – one seed per hue; the build generates 50…950 in OKLCH.
  //    A seed can reference a brand colour. "steps" can pin individual shades.
  "palettes": {
    "red":    { "seed": "{brand.red}" },
    "slate":  { "seed": "{brand.slate}" },
    "gray":   { "seed": "#6E6E73", "steps": { "50": "#F5F5F7", "100": "#E8E8ED", "300": "#D2D2D7", "900": "#1D1D1F" } },
    "blue":   { "seed": "#0066CC" },
    "teal":   { "seed": "#0E7490" },
    "green":  { "seed": "#1A7F37" },
    "amber":  { "seed": "#9A5B00" },
    "crimson":{ "seed": "#B3261E" },
    "violet": { "seed": "#7C3AED" }
  },

  // 3. Themes – map each role to a palette shade or a literal colour.
  "themes": {
    "light": {
      "default": true,
      "surface": {
        "bg": "{gray.50}", "surface": "#FFFFFF", "raised": "#FFFFFF",
        "translucent": "rgba(255,255,255,0.72)",
        "text": "{gray.900}", "textMuted": "#6E6E73", "textDisabled": "#AEAEB2",
        "border": "{gray.300}", "borderStrong": "#86868B",
        "focusRing": "{blue.600}", "overlay": "rgba(0,0,0,0.40)"
      },
      "intents": {
        "primary":   { "base": "{blue.600}", "on": "#FFFFFF" },   // #0066CC
        "secondary": { "base": "#1D1D1F", "on": "#FFFFFF" },
        "success":   { "base": "#1A7F37", "on": "#FFFFFF" },
        "warning":   { "base": "#9A5B00", "on": "#FFFFFF" },
        "danger":    { "base": "#B3261E", "on": "#FFFFFF" },
        "info":      { "base": "#0E7490", "on": "#FFFFFF" },
        "neutral":   { "base": "#6E6E73", "on": "#FFFFFF" },
        "accent":    { "base": "{brand.red}", "on": "#FFFFFF" }   // brand moments only
      }
    },
    "dark": {
      "surface": {
        "bg": "#0E1116", "surface": "#161B22", "raised": "#1C2230",
        "translucent": "rgba(22,27,34,0.72)",
        "text": "#E6EDF3", "textMuted": "#9DA7B3", "textDisabled": "#5B6573",
        "border": "#2D3542", "borderStrong": "#6E7681",
        "focusRing": "#4CC9F0", "overlay": "rgba(0,0,0,0.60)"
      },
      "intents": {
        "primary":   { "base": "#4D9FFF", "on": "#0E1116" },
        "secondary": { "base": "#E6EDF3", "on": "#0E1116" },
        "success":   { "base": "#3DDC97", "on": "#0E1116" },
        "warning":   { "base": "#FFC857", "on": "#0E1116" },
        "danger":    { "base": "#FF7B72", "on": "#0E1116" },
        "info":      { "base": "#4CC9F0", "on": "#0E1116" },
        "neutral":   { "base": "#8B949E", "on": "#0E1116" },
        "accent":    { "base": "#FF4D5E", "on": "#0E1116" },   // neon brand red
        "highlight": { "base": "#B98CFF", "on": "#0E1116" }    // violet, charts/tags
      },
      "glow": true          // subtle neon glow on focus ring & solid buttons only
    }
    // add more: "brand-x": { "extends": "light", "intents": { "primary": { … } } }
  },

  // 4. Typography
  "typography": {
    "fontFamily": "Noto Sans",
    "fallback": ["system-ui", "-apple-system", "Segoe UI", "Roboto", "Arial", "sans-serif"],
    "monoFamily": "Noto Sans Mono",
    "weights": [400, 500, 600, 700],
    "baseSizePx": 14,
    "scaleRatio": 1.125            // used to derive md…4xl, rounded to whole px
  },

  // 5. Shape, depth, density, motion
  "shape":   { "radius": { "sm": 6, "md": 8, "lg": 12, "xl": 18, "full": 9999 }, "buttonShape": "rounded" }, // or "pill"
  "layout":  { "navRailWidth": 88, "appBarHeight": 56, "bottomNavHeight": 64, "mobileBreakpoint": "md" },
  "density": { "default": "comfortable", "controlHeights": { "sm": 28, "md": 36, "lg": 44 }, "compactDelta": -4 },
  "motion":  { "fast": 120, "normal": 200, "slow": 320, "easing": "cubic-bezier(0.25, 0.1, 0.25, 1)" },
  "effects": { "translucentBlurPx": 20, "shadowStyle": "soft" }
}
```

Hand-checked contrast of these defaults (computed during planning; the build re-checks):

| Light (vs `#FFFFFF` / `#F5F5F7`) | ratio | Dark (vs page `#0E1116` / surface `#161B22`) | ratio |
|---|---|---|---|
| primary `#0066CC` | 5.6 / 5.1 | primary `#4D9FFF` | 7.0 / 6.4 |
| secondary `#1D1D1F` | 16.8 / 15.5 | secondary `#E6EDF3` | 16.0 / 14.6 |
| success `#1A7F37` | 5.1 / 4.7 | success `#3DDC97` | 10.7 / 9.8 |
| warning `#9A5B00` | 5.4 / 5.0 | warning `#FFC857` | 12.3 / 11.3 |
| danger `#B3261E` | 6.5 / 6.0 | danger `#FF7B72` | 7.5 / 6.9 |
| info `#0E7490` | 5.4 / 4.9 | info `#4CC9F0` | 9.8 / 9.0 |
| accent (brand red) `#CC0000` | 5.9 / 5.4 | accent `#FF4D5E` | 5.8 / 5.3 |
| muted text `#6E6E73` | 5.1 / 4.7 | muted text `#9DA7B3` | – / 7.1 |

Dark solid fills use dark text (`on: #0E1116`); the same ratios apply.

### Where the org colours go
- **Primary is blue** (`#0066CC` light, `#4D9FFF` dark) – all main actions, links, selected states, focus ring.
- **Brand red `#CC0000`** is the `accent` intent, used only for brand moments: top bar brand stripe, logo area, active side-nav indicator, highlights. Not for buttons, so it never competes with `danger`.
- **Black** is `secondary` (`#1D1D1F` light, off-white in dark) for strong secondary buttons.
- **Slate** backs neutral surfaces/borders in dark mode and is exposed as `--gfk-slate-*`.
- **Danger** stays a distinct crimson (`#B3261E` / coral `#FF7B72` in dark); destructive actions still show an icon and an explicit verb.

## Generated semantic tokens (what components use)

For each intent `primary | secondary | success | warning | danger | info | neutral | accent | highlight`:

| Token | Derived from `base` |
|---|---|
| `--gfk-color-{intent}` | base |
| `--gfk-color-{intent}-hover` | light: 8% darker (OKLCH L); dark: 8% lighter |
| `--gfk-color-{intent}-active` | light: 14% darker; dark: 14% lighter |
| `--gfk-color-{intent}-subtle` | base at 10% over surface (light) / 16% (dark) |
| `--gfk-color-{intent}-subtle-hover` | 16% / 24% |
| `--gfk-color-{intent}-border` | base at 40% |
| `--gfk-color-{intent}-text` | base, auto-darkened/lightened until ≥ 4.5:1 on surface |
| `--gfk-color-on-{intent}` | `on` |

Surface tokens: `--gfk-color-bg`, `-surface`, `-surface-raised`, `-surface-translucent`, `-text`, `-text-muted`, `-text-disabled`, `-border`, `-border-strong`, `-focus-ring`, `-overlay`.

Brand tokens are also exposed for brand moments: `--gfk-brand-red`, `--gfk-brand-black`, `--gfk-slate-{50…950}`.

## Typography

**Font: Noto Sans**, self-hosted by default via `@fontsource/noto-sans` (comes through JFrog, works where Google Fonts is blocked); `@gic-forge-kit/styles/fonts-google-cdn.css` is the opt-in CDN alternative.

**Base size 14px** → `--gfk-font-size-base: 0.875rem`, applied on `body`. We do **not** set `html { font-size }`, so the user's browser font setting and zoom keep working and third-party `rem` values are not shrunk.

| Token | px | rem | Line height | Use |
|---|---|---|---|---|
| `--gfk-font-size-xs` | 12 | 0.75 | 16px | Captions, helper text |
| `--gfk-font-size-sm` | 13 | 0.8125 | 18px | Dense tables, small buttons |
| **`--gfk-font-size-base`** | **14** | **0.875** | **20px** | **Body, inputs, md buttons** |
| `--gfk-font-size-md` | 16 | 1 | 24px | Lead text, lg buttons |
| `--gfk-font-size-lg` | 18 | 1.125 | 26px | H5 |
| `--gfk-font-size-xl` | 20 | 1.25 | 28px | H4 |
| `--gfk-font-size-2xl` | 24 | 1.5 | 32px | H3 |
| `--gfk-font-size-3xl` | 30 | 1.875 | 38px | H2 |
| `--gfk-font-size-4xl` | 36 | 2.25 | 44px | H1 / page title |

Weights: 400 body, 500 buttons/labels, 600 headings, 700 emphasis. Headings ≥ 2xl get `letter-spacing: -0.01em` (Apple-like tight display type).

## Other scales (also from the config)

| Scale | Tokens |
|---|---|
| Spacing (4px grid) | `--gfk-space-0` 0, `-0-5` 2, `-1` 4, `-2` 8, `-3` 12, `-4` 16, `-5` 20, `-6` 24, `-8` 32, `-10` 40, `-12` 48, `-16` 64 |
| Radius | `--gfk-radius-sm` 6, `-md` 8 (controls), `-lg` 12 (cards), `-xl` 18 (dialogs), `-full` |
| Shadow (light, soft) | `--gfk-shadow-sm/md/lg/xl`: large blur, low opacity (e.g. `0 4px 24px rgba(0,0,0,.06)`). Dark uses lighter borders + `--gfk-glow-{intent}` instead |
| Effects | `--gfk-blur-translucent: 20px` → `backdrop-filter: saturate(180%) blur(20px)` on top bars, menus |
| Z-index | dropdown 1000, sticky 1100, overlay 1200, modal 1300, popover 1400, toast 1500, tooltip 1600 |
| Motion | 120 / 200 / 320ms, easing from config; all set to 0 under `prefers-reduced-motion` |
| Control heights | sm 28, md 36, lg 44 (compact: −4) |
| Breakpoints (SCSS) | sm 576, md 768, lg 1024, xl 1280, 2xl 1536 |

## Theme switching

```html
<html data-gfk-theme="light">   <!-- default; "dark" by user choice -->
<html data-gfk-density="compact">
```
- Light is the default. Dark is **only** applied when the user chooses it (toggle in the app bar), not automatically. Optional `"system"` mode exists for apps that want to follow the OS.
- `setTheme()` in `js-utils`, wrapped by `GfkThemeService` (signals) in `ngx`; the choice is stored in `localStorage` and applied before first paint by a small inline script (included in the starter's `index.html`) to avoid a flash.
- Brand sub-themes: add an entry under `themes` with `"extends": "light"` and override only what differs.

## Button standard

| Variant | Light look | Dark look | Use |
|---|---|---|---|
| `solid` | Fill `{intent}`, text `on-{intent}` | Neon fill, dark text, faint glow on hover/focus | One main action per view |
| `outline` | Hairline `{intent}-border`, text `{intent}-text` | Same, neon text | Secondary actions |
| `soft` | Fill `{intent}-subtle` | Same | Filters, dense UIs |
| `ghost` | Transparent, subtle fill on hover | Same | Toolbars, row actions |
| `link` | Text only | Same | Inline actions |

Intents for buttons: `primary` (default), `secondary`, `success`, `warning`, `danger`, `neutral`.

| Size | Height | Padding x | Font | Icon |
|---|---|---|---|---|
| `sm` | 28 | 12 | 13 | 16 |
| `md` | 36 | 16 | 14 | 18 |
| `lg` | 44 | 20 | 16 | 20 |

Shape from config: `rounded` (radius-md, default) or `pill` (Apple-web style).

States: hover/active tokens with no layout shift; focus only on `:focus-visible` (2px `--gfk-color-focus-ring`, 2px offset; + glow in dark); disabled via `aria-disabled` (stays focusable for tooltips); loading = spinner + `aria-busy`, width preserved; toggle = `aria-pressed`.

Rules: one `solid primary` per view; Cancel = `outline neutral`; primary action last (right); destructive = icon + explicit verb, `solid danger` only in confirmation dialogs.

```html
<!-- CSS only -->
<button class="gfk-btn gfk-btn--solid gfk-btn--primary gfk-btn--md">Save</button>
<!-- Angular -->
<button gfkButton variant="solid" intent="primary" [loading]="saving()">Save</button>
```
