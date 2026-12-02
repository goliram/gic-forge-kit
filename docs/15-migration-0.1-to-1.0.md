# 15 – Migrating from 0.1 to 1.0

Changes since `0.1.0` that apps may notice, collected from the pending change files. Most apps need **no code changes**; check the items marked ⚠.

## Colours (styles) – ADR-0010

The intent colours now come from the GIC app palette, with shades that pass WCAG AA.

| Token | 0.1 light / dark | 1.0 light / dark |
|---|---|---|
| `--gfk-color-primary` | `#0066CC` / `#4D9FFF` | `#097BB8` / `#00AAFF` |
| `--gfk-color-success` | `#1A7F37` / `#3DDC97` | `#0A8558` / `#48C78E` |
| `--gfk-color-danger` | `#B3261E` / `#FF7B72` | `#D53A3E` / `#EE5353` |
| `--gfk-color-warning` | `#9A5B00` / `#FFC857` | `#FFB70F` / `#FFB70F` |
| `--gfk-color-info` | `#0E7490` / `#4CC9F0` | `#0D7F98` / `#0DCAF2` |

- Apps that use the tokens restyle automatically.
- ⚠ **Warning now uses dark text** in the light theme too (`--gfk-color-on-warning` is `#090A0C`). If you put **white text on a warning background yourself**, switch to `var(--gfk-color-on-warning)`.
- ⚠ Search your app for hard-coded `#0066CC` (favicons, charts, email templates, Storybook/Sentry branding) and use `#097BB8` or the token.
- **New token `--gfk-color-link`** (`#3B3B97` light / `#7982E5` dark). Plain `<a>` and `.gfk-link` use it instead of primary. To keep links in primary blue: `:root { --gfk-color-link: var(--gfk-color-primary-text); }`, or remove `surface.link` from your theme in `gfk.config.json`.
- Custom themes in `gfk.config.json` that `extends` a built-in theme inherit the new colours unless they set their own intents.

## Data table (ngx + styles)

- ⚠ Filter-row cells are now `<td>` instead of `<th>` (empty header cells were an accessibility error). If your own CSS targets `.gfk-table__filter-row th`, change it to `td`.

## Packaging (ngx)

- Built with `@angular/build:library` instead of ng-packagr. The published package has the same files, entry points and imports – nothing to change.

## Styles without a bundler

- `fonts.css` imports `@fontsource/noto-sans` by package name, which only a bundler resolves. Pages that load `fonts.css` with a plain `<link>` fell back to the system font; link the font files directly or use `fonts-google-cdn.css` (see `@gic-forge-kit/styles` README).

## New

- `npm create @gic-forge-kit/app my-app` creates a project from the starter in one step (doc 08).
- Every component has a docs page in Storybook (when to use, accessibility, API).

## Checklist

1. Update all `@gic-forge-kit/*` packages to the same `1.0.x` version.
2. Search for `#0066CC`, white text on warning backgrounds, and `.gfk-table__filter-row th`.
3. Decide whether links should stay primary blue (see above).
4. Run your app in light and dark theme and check buttons, alerts, badges and links.
