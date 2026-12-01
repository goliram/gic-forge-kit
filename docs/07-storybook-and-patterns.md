# 07 – Storybook & Pattern documentation (separate repo)

Storybook lives in its **own Bitbucket repository: `gic-forge-kit-docs`**, and is hosted on a Linux VM. It documents all three packages and the multi-component patterns.

## Why a separate repo works, and how we keep it in sync

| Concern | Solution |
|---|---|
| Docs must match released code | Docs repo depends on **published** `@gic-forge-kit/*` from JFrog, exact version pinned. What you read is what you install. |
| Seeing unreleased work | Monorepo `main` publishes a prerelease on every merge (`x.y.z-next.<build>`, dist-tag `next`). Docs repo branch `next` tracks it and deploys to `/next/`. |
| Writing stories while building a component | `npm run link:local -- ../gic-forge-kit` in the docs repo points the packages at the monorepo's `dist/` folders (pnpm/npm overrides with `file:`); revert with `npm run link:reset`. |
| Docs per version | Each release is deployed to `/v<version>/`; `/latest/` and `/next/` are symlinks. A toolbar version switcher links between them. |
| Component author forgets docs | Monorepo Definition of Done requires a linked docs-repo PR; reviewers check both. |

The monorepo keeps **unit tests** and `apps/playground` (a small Angular app for manual testing); all stories, MDX and patterns live in the docs repo.

## Repo layout

```
gic-forge-kit-docs/
├── .storybook/
│   ├── main.ts            # framework @storybook/angular, addons
│   ├── preview.ts         # loads fonts.css + gfk.css, provideGfk(), theme toolbar
│   ├── manager.ts         # GIC branding, version switcher
│   └── theme.ts           # Storybook UI theme built from tokens.json
├── src/
│   ├── getting-started/   # Introduction, Installation (JFrog .npmrc), Theming, CSS-only usage, Icons, Changelog
│   ├── foundations/       # Colors (live from tokens.json + contrast badges), Typography, Spacing, Radius, Shadows, Motion, Icons gallery
│   ├── components/<category>/<component>/{component.mdx, component.stories.ts}
│   ├── patterns/<area>/<pattern>/{pattern.mdx, pattern.stories.ts, demo.ts}
│   └── utilities/         # js-utils module pages (examples from TSDoc)
├── server/                # same tiny static server as the starter (see doc 12)
├── ecosystem.config.cjs   # pm2
├── angular.json, package.json, .npmrc (JFrog), Jenkinsfile
└── README.md
```

## Storybook setup
- Storybook 10.6 with `@storybook/angular`; addons: `@storybook/addon-docs`, `@storybook/addon-a11y`, `@storybook/addon-vitest` (play-function tests in CI), `@storybook/addon-themes` (toolbar: light/dark, comfortable/compact).
- Compodoc generates the API tables from the published package's types.
- Light theme is the default in every story, matching the product default.

## Sidebar
```
Getting started · Foundations · Components (Actions, Forms, Overlays, Feedback, Navigation, Data display) · Patterns · Utilities
```

## Component page template (MDX)
1. Overview + primary story  2. When to use / not  3. Anatomy  4. Variants, intents, sizes, states  5. Do / Don't  6. Accessibility (keyboard table, ARIA, APG link)  7. API (`<ArgTypes />`)  8. CSS-only usage

## Patterns (multi-component)
| Area | Patterns |
|---|---|
| Forms | Login, Registration with validation, Multi-step form (stepper), Inline edit |
| Feedback | Confirm destructive action, Toast after save, Page vs inline errors, Loading & skeletons |
| Data | Filterable data table (search + filters + table + pagination + empty state), Bulk actions |
| Layout | App shell (translucent top bar + side nav + breadcrumb), Settings page, Dashboard cards |
| Navigation | Master–detail with drawer, Tabs with routed content |

Pattern page sections: Problem · Live example (light/dark) · Components used (links) · Behaviour (validation timing, loading, focus management) · Variations · Accessibility flow · Copyable code · Do/Don't.
Each pattern has a **play function** driving the whole flow, so patterns double as integration tests.

## Build & hosting
- `npm run build-storybook` → `storybook-static/` (plain static files).
- Hosted on a Linux VM with **pm2**, using the same static server as the apps (doc 12), so ops has one model for everything. Versioned folders on the VM:
  ```
  /opt/gfk-docs/releases/1.2.0/  1.3.0/  next-2026-12-01.42/
  /opt/gfk-docs/site/v1.2.0 → ../releases/1.2.0     (one symlink per version)
  /opt/gfk-docs/site/latest → ../releases/1.3.0
  /opt/gfk-docs/site/next   → ../releases/next-…
  ```
  The server serves `/opt/gfk-docs/site` with directory routing; `/` redirects to `/latest/`.
- Every build is also uploaded to the JFrog generic repo `gfk-docs-local/<version>/storybook-static.tgz`, so any version can be redeployed or restored from there.
- Jenkins pipeline: see doc 09.
