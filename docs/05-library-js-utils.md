# 05 – @gic-forge-kit/js-utils

Framework-agnostic TypeScript utilities. Zero runtime dependencies. Used by `ngx` and usable from any JS app.

## Modules (each is a subpath export, tree-shakable)

| Subpath | Contents |
|---|---|
| `@gic-forge-kit/js-utils/dom` | `isBrowser`, `onClickOutside`, `lockScroll/unlockScroll`, `getFocusableElements`, `trapFocus`, `observeResize` |
| `…/a11y` | `createId(prefix)`, `announce(message, politeness)` (live region), `prefersReducedMotion()` |
| `…/keyboard` | `Keys` constants, `isActivationKey`, `createRovingTabindex(container, options)`, `typeahead` helper |
| `…/theme` | `setTheme('light'|'dark'|'system')`, `getTheme()`, `setDensity()`, `watchSystemTheme(cb)`, `THEME_STORAGE_KEY`, pre-paint snippet string |
| `…/color` | `contrastRatio(a, b)`, `meetsWcag(a, b, level, size)`, `hexToRgb`, `toOklch` (used by token tests) |
| `…/format` | `formatNumber`, `formatCurrency`, `formatDate`, `formatRelativeTime`, `formatFileSize` – thin `Intl` wrappers with cached formatters and a default locale |
| `…/events` | `debounce`, `throttle`, `rafThrottle`, typed `EventEmitter` |
| `…/object` | `deepMerge`, `isPlainObject`, `pick`, `omit` |
| `…/string` | `slugify`, `kebabCase`, `truncate`, `escapeHtml` |
| `…/storage` | Safe `localStorage`/`sessionStorage` wrappers (try/catch, JSON, namespace `gfk:`) |
| `…/validation` | Pure validators: `isEmail`, `minLength`, `pattern`… (Angular validators in `ngx` wrap these) |

Add a module only when at least two consumers need it (`ngx` + an app, or two components). This is not a lodash replacement.

## API rules
- Pure functions where possible; anything that touches `window`/`document` must be **SSR-safe** (check `isBrowser()` and no-op).
- Every function that attaches listeners/observers returns a **cleanup function**.
- No classes unless state is needed; no default exports.
- TSDoc on every export (`@example` required) – Storybook doc pages are generated from it.
- Strict TS (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`).

## Build & test
- `tsup` → ESM only (`"type": "module"`), `.d.ts`, `sideEffects: false`, target ES2022.
- `package.json` `exports` map lists each subpath; `typesVersions` not needed with `moduleResolution: bundler`.
- Vitest with `happy-dom` environment; coverage via `@vitest/coverage-v8` → `lcov` for Sonar. Target ≥ 90% lines.
