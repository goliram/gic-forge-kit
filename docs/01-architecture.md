# 01 – Architecture

## Repository layout (Rush)

```
gic-forge-kit/
├── rush.json                        # project list, Rush + pnpm versions
├── common/
│   ├── config/rush/
│   │   ├── .npmrc                   # JFrog npm virtual repo for installs
│   │   ├── .npmrc-publish           # JFrog npm local repo for publishing
│   │   ├── command-line.json        # custom commands: test, lint, storybook…
│   │   ├── version-policies.json    # lockstep policy "forge-kit"
│   │   ├── build-cache.json         # local build cache
│   │   ├── pnpm-config.json
│   │   └── pnpm-lock.yaml           # single lockfile (committed)
│   ├── autoinstallers/rush-prettier # prettier for git hooks
│   └── git-hooks/                   # pre-commit, commit-msg
├── tools/
│   ├── tsconfig/                    # @gic-forge-kit/tsconfig (private)
│   ├── eslint-config/               # @gic-forge-kit/eslint-config (private)
│   └── stylelint-config/            # @gic-forge-kit/stylelint-config (private)
├── libraries/
│   ├── styles/                      # @gic-forge-kit/styles
│   ├── js-utils/                    # @gic-forge-kit/js-utils
│   └── ngx/                         # @gic-forge-kit/ngx
├── apps/
│   └── playground/                  # small Angular app for manual testing (private)
└── docs/                            # these planning docs, ADRs
```

## Repositories (all on Bitbucket, all built by Jenkins)

| Repo | Contents | Consumes |
|---|---|---|
| `gic-forge-kit` | This monorepo: the three libraries, tooling, playground | – |
| `gic-forge-kit-docs` | Storybook: foundations, components, patterns (doc 07) | published `@gic-forge-kit/*` (`latest` / `next`) |
| `gic-forge-kit-starter` | Template app + init script + pm2 hosting (docs 08, 12) | published `@gic-forge-kit/*` |

Docs and starter consume the packages from JFrog exactly like a real app, which catches packaging mistakes.

## Dependency graph

```
            ┌──────────────────────┐
            │ @gic-forge-kit/ngx   │
            └─────┬──────────┬─────┘
       peerDep    │          │   peerDep
                  ▼          ▼
   ┌────────────────────┐  ┌────────────────────────┐
   │ @gic-forge-kit/    │  │ @gic-forge-kit/        │
   │ styles             │  │ js-utils               │
   └────────────────────┘  └────────────────────────┘
          ▲   (no dependency between these two)   ▲
          └──────────── apps/playground ──────────┘
```

Rules:
- `styles` and `js-utils` do not depend on each other or on anything at runtime.
- Token values are generated **once** (in `styles`). `styles` also emits a typed `tokens` module (`@gic-forge-kit/styles/tokens`) for the rare case code needs a value; `ngx` imports it from there.
- Inside the monorepo, packages reference each other with `workspace:*`; Rush/pnpm rewrites this to real versions on publish.

## Where the CSS for components lives

Single source of truth: **component CSS lives in `@gic-forge-kit/styles`** (`.gfk-btn`, `.gfk-input`, …). Angular components put the classes on their host and **do not** duplicate styles.

Why:
- Teams on non-Angular stacks (legacy JSP, server-rendered pages, email-like static pages) can still use the look.
- One place to fix a visual bug.
- Angular components stay small; style budgets are shared.

How: Angular components use `ViewEncapsulation.None` and only host bindings (`host: { class: 'gfk-btn', '[class.gfk-btn--primary]': '…' }`). Layout-only internals that have no meaning outside Angular may have a small component stylesheet, still token-only.

## Build pipeline per package

| Package | Builder | Output |
|---|---|---|
| styles | `scripts/build-tokens.mjs` (config → tokens, contrast check) → Sass (`scripts/build-css.mjs`) | `dist/css/*.css`, `src/**` (SCSS API), `dist/tokens/*.{js,d.ts,json}`, `dist/fonts/*.css` |
| js-utils | tsup (esbuild) | ESM + `.d.ts`, one subpath per module, `sideEffects: false` |
| ngx | `@angular/build:library` (entry points from `exports` in `package.json`; `publishFolder: dist`) | Angular Package Format; core in `src/`, one **secondary entry point per folder** at the package root (`button/` → `@gic-forge-kit/ngx/button`) |

## Runtime contract for consuming apps

```ts
// app.config.ts
import { provideGfk } from '@gic-forge-kit/ngx';

export const appConfig: ApplicationConfig = {
  providers: [
    provideGfk({ theme: 'light', density: 'comfortable' }),   // dark only by user choice
    provideGfkIcons(withMaterialSymbols()),
  ],
};
```
```jsonc
// angular.json → styles
"styles": [
  "@gic-forge-kit/styles/fonts.css",   // Noto Sans (self-hosted)
  "@gic-forge-kit/styles/gfk.css",     // tokens + reset + base + components + utilities
  "src/styles.scss"
]
```
