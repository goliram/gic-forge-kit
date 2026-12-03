# GIC Forge Kit

An in-house UI framework built from scratch. It ships as three libraries:

| Package | What it is | Depends on |
|---|---|---|
| `@gic-forge-kit/styles` | CSS framework: design tokens, themes, reset, typography, component CSS, a few utilities. Works without Angular. | nothing |
| `@gic-forge-kit/js-utils` | Framework-agnostic TypeScript helpers: DOM, a11y, keyboard, formatting, theme switching. | nothing |
| `@gic-forge-kit/ngx` | Angular component library (standalone, signals, OnPush). | `styles`, `js-utils` (peer deps) |

Alongside them:

- **Docs site** (separate repo `gic-forge-kit-docs`): Storybook with foundations, component docs and **Patterns** (screens built from several components), hosted on a Linux VM with pm2.
- **Starter template** (separate repo `gic-forge-kit-starter`): the Angular app new projects start from. `npm create @gic-forge-kit/app my-app` (package `tools/create-app`) downloads it and runs its `npm run init`, which asks for name/description and rewrites the project; served as an SPA by pm2.

Design: Noto Sans, 14px base, Apple-style light theme (default), neon eye-comfort dark theme by choice, primary blue, org red `#CC0000` as brand accent, black / slate – **all from one file, `libraries/styles/gfk.config.json`**. Icons: Material Symbols SVG, pluggable (e.g. Clarity). CI: Jenkins. Registry: **JFrog Artifactory only** (npm installs, library publishing, app releases, docs builds). Quality: SonarQube.

> Status: **v0.1 implemented – trial on GitHub.** Libraries, docs site and starter template are built and tested. See [docs/13-trial-and-move-to-org.md](docs/13-trial-and-move-to-org.md) for moving to the organisation (JFrog, Jenkins, Linux VM).

## Quick start (this monorepo)

```bash
npm install -g @microsoft/rush
rush install            # installs everything (pnpm, one lockfile)
rush build              # tokens → styles → js-utils → ngx → playground
rush test               # styles (node:test), js-utils (Vitest), ngx (Vitest via Angular CLI)
cd apps/playground && npx ng serve     # http://localhost:4200 – every component, light/dark, mobile
```

Create installable packages (used by the docs and starter repos until the packages are on a registry):

```bash
rush publish --pack --include-all --publish --release-folder dist-packages
```

Change the brand, colours, font size or layout: edit `libraries/styles/gfk.config.json`, then `rush build`.

## Repositories

| Repo | What | Trial hosting |
|---|---|---|
| `gic-forge-kit` (this) | The three libraries + playground | GitHub Actions CI, tarballs as build artifacts |
| `gic-forge-kit-docs` | Storybook: foundations, CSS, components, data table reference, patterns, js-utils | GitHub Pages |
| `gic-forge-kit-starter` | Template app: `npm run init`, pm2 `ecosystem.config.cjs`, production server; created with `npm create @gic-forge-kit/app` | GitHub template repository |

## What is in the box

- **Tokens** from one config file, OKLCH palette generation, WCAG AA contrast check at build time, light (Apple-style) + dark (neon) themes, compact density.
- **CSS framework**: reset, Noto Sans typography (14px base), buttons, forms, table + data table, cards, alerts, toasts, dialogs (bottom sheet on mobile), menus, tabs, navigation rail (bottom bar on mobile), app shell, utilities – all in `@layer gfk.*`.
- **js-utils**: a11y, dom, keyboard, theme, color, format, events, object, string, storage, svg, validation (98% line coverage).
- **ngx** (19 entry points): core (`provideGfk`, theme, breakpoints, icons with Material Symbols / Clarity / custom sets), button, badge/tag, avatar, card, alert, empty-state, progress/skeleton, spinner, form-field, checkbox/switch/radio, tabs (@angular/aria), dialog + confirm, menu, tooltip, toast, pagination, **data table** (search, sort, filters, pagination, selection, column menu, CSV export, server-side mode, mobile cards, persisted state), layout (shell, app bar, nav rail, page header, breadcrumb, theme toggle).

## Documentation map

| Doc | Covers |
|---|---|
| [00 – Plan & roadmap](docs/00-plan-and-roadmap.md) | Phases, deliverables, definition of done |
| [01 – Architecture](docs/01-architecture.md) | Repo layout, package boundaries, build pipeline |
| [02 – Monorepo tooling (Rush)](docs/02-monorepo-rush.md) | Why Rush, setup, daily commands, JFrog registry config |
| [03 – Design tokens & theming](docs/03-design-tokens-and-theming.md) | Colors, typography (Noto Sans, 14px), spacing, themes, button standards |
| [04 – @gic-forge-kit/styles](docs/04-library-styles.md) | CSS framework structure and rules |
| [05 – @gic-forge-kit/js-utils](docs/05-library-js-utils.md) | Utility modules and API rules |
| [06 – @gic-forge-kit/ngx](docs/06-library-ngx.md) | Angular component standards and component backlog |
| [07 – Storybook & Patterns](docs/07-storybook-and-patterns.md) | Separate docs repo, versioned hosting, pattern docs |
| [08 – Starter template & init CLI](docs/08-starter-template-and-cli.md) | Template repo, CLI vs shell script decision |
| [09 – CI, JFrog, SonarQube, releases](docs/09-ci-jfrog-sonar-release.md) | Jenkins pipelines, quality gates, publishing |
| [10 – Conventions](docs/10-conventions.md) | Naming, commits, code style, a11y checklist |
| [11 – Icons](docs/11-icons.md) | Material Symbols default, pluggable icon sets (Clarity) |
| [12 – Hosting with pm2](docs/12-hosting-with-pm2.md) | Express SPA server, ecosystem file, VM deploy & rollback |
| [13 – Trial and move to org](docs/13-trial-and-move-to-org.md) | GitHub trial setup and the exact changes for JFrog / Jenkins / VM |
| [14 – Versioning, releases and support](docs/14-versioning-and-support.md) | SemVer rules, what is breaking, deprecation, release steps, support policy |
| [15 – Migrating 0.1 → 1.0](docs/15-migration-0.1-to-1.0.md) | Colour changes, data table markup, checklist for apps |
| [16 – Status and handoff](docs/16-status-and-handoff.md) | Current state, next steps, open questions, organisation smoke test, lessons learned |
| [adr/](docs/adr/) | Architecture decision records |

## Pinned baseline (checked 2026-12-01)

| Tool | Version |
|---|---|
| Node.js | 24 LTS (Angular 22 supports `^22.22.3 \|\| ^24.15.0 \|\| >=26`) |
| Angular / CLI / CDK / Aria | 22.3.x |
| Library build | `@angular/build:library` 22.3.x (replaced ng-packagr) |
| Rush | 5.182.x, with pnpm as the package manager |
| Storybook | 10.6.x (`@storybook/angular`) |
| Vitest | 5.x |
| Token build | own zero-dependency script (`libraries/styles/scripts/build-tokens.mjs`) – see ADR-0009 |
| Sass | 1.108.x |
| tsup | 9.x |
| Font | Noto Sans via `@fontsource/noto-sans` 5.x (self-hosted) |
| Icons | `@material-symbols/svg-400` 0.49.x; optional `@cds/core` 6.x (Clarity) |
| Server (starter) | Express 5.3, helmet 8, compression 1.8, http-proxy-middleware 4 |
| pm2 | already on servers; template ships `ecosystem.config.cjs` |
| Registry & artifacts | org JFrog Artifactory (npm virtual repo + generic repos) |

TypeScript: use whatever range Angular 22 declares, not simply the latest (TS 7 is out; confirm Angular support before moving).
