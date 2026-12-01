# 00 – Plan & Roadmap

## Goals
1. One design language for GIC apps: one set of tokens, themes, fonts (Noto Sans) and component behaviour.
2. Three independently consumable packages: `@gic-forge-kit/styles`, `@gic-forge-kit/js-utils`, `@gic-forge-kit/ngx`.
3. Living documentation in Storybook, covering single components **and** multi-component patterns.
4. A starter template on Bitbucket so a new app is running in minutes.
5. Works inside the org's constraints: Nexus as the only registry, SonarQube quality gates, Jenkins CI, no Nx.
6. Apps are served as SPAs by pm2 on Linux VMs.

## Non-goals (for v1)
- React/Vue wrappers (the CSS + js-utils layer keeps that possible later).
- Charts, rich-text editor, full data grid (virtual scroll, column pinning). The v1 table is a simple one.
- Public npmjs publishing.

## Phases

| # | Phase | Deliverables | Exit criteria |
|---|---|---|---|
| 0 | **Decisions & scaffolding** | Rush repo, pnpm via Nexus, shared tsconfig/eslint/stylelint/prettier, 3 empty packages + playground app, Jenkinsfile skeleton | `rush install && rush build` is green in Jenkins; Sonar receives an analysis |
| 1 | **Design tokens** | `gfk.config.json` + schema (single source), `build-tokens.mjs` (seed → OKLCH scales), Style Dictionary → CSS/SCSS/TS/JSON; Apple-style light (default) + neon dark; Noto Sans wired | Changing a brand colour in the config regenerates everything; contrast test passes in both themes |
| 2 | **styles core** | Cascade layers, reset, base typography, focus ring, utilities, component CSS for Button family | Plain-HTML button demo matches Figma/spec in both themes |
| 3 | **js-utils core** | dom, a11y, keyboard, theme, format, id, events modules; 90% coverage | Published `0.x` to Nexus hosted repo |
| 4 | **ngx foundation** | Library workspace, secondary entry points, `provideGfk()`, theme service, icon registry (Material Symbols + Clarity adapter, doc 11), Wave A components | Each component: tests, story, MDX, axe clean |
| 5 | **ngx forms & overlays** | Wave B (forms, CVA + signal forms) and Wave C (overlays, feedback) | Form pattern + dialog pattern docs done |
| 6 | **ngx navigation & data** | Wave D (tabs, table, pagination, app shell…) | App shell + data table patterns done |
| 7 | **Docs repo** (`gic-forge-kit-docs`) | Storybook repo set up in Phase 1, grows each wave; versioned deploy (`/latest`, `/next`, `/vX.Y.Z`) to the Linux VM with pm2 (doc 07) | Jenkins deploys `next` on every monorepo merge and each release automatically |
| 8 | **Starter template** | Bitbucket repo `gic-forge-kit-starter`: Angular app, `npm run init`, Express SPA server + pm2 `ecosystem.config.cjs`, runtime config, Jenkinsfile with DEV/UAT/PROD deploy (docs 08, 12); later `npm create @gic-forge-kit/app` | New dev goes from clone to running app with their name in < 5 minutes; same artifact deploys to all envs via pm2 |
| 9 | **1.0 release** | Versioning policy, migration notes, support process | `1.0.0` of all three packages published in lockstep |

Phases 1–3 can run in parallel once Phase 0 is done. The docs repo (Phase 7) starts in Phase 1 for foundations and grows with each wave; it is listed separately only for the hosting/versioning work.

## Definition of done (per component)
- [ ] Uses only tokens; looks right in light, dark, and compact density
- [ ] Keyboard: full operation, visible `:focus-visible` ring, correct tab order
- [ ] ARIA roles/states per WAI-ARIA APG; passes `@storybook/addon-a11y` (axe) with zero violations
- [ ] Signal inputs/outputs; OnPush; works zoneless
- [ ] Unit tests ≥ 85% lines for the component; interaction tests in Storybook for complex ones
- [ ] Story with controls for every input + MDX page in the docs repo (linked PR): when to use / when not, anatomy, variants, a11y notes, API table
- [ ] Rush change file added

## Decisions made

| # | Topic | Decision | Where |
|---|---|---|---|
| D1 | Monorepo | Rush + pnpm (Lerna depends on Nx) | ADR-0001, doc 02 |
| D2 | Behaviour primitives | `@angular/cdk` + `@angular/aria` allowed; all visuals ours | ADR-0004, doc 06 |
| D3 | Colours | Org: red `#CC0000`, black `#000000`, slate. Standard intents created by us. All from **one config file** `gfk.config.json` | ADR-0005, doc 03 |
| D4 | Themes | Apple-style light (default); neon, eye-comfort dark by user choice | doc 03 |
| D5 | CI | Jenkins (multibranch, Bitbucket source) | doc 09 |
| D6 | Icons | Material Symbols SVG (free, Apache-2.0) default; pluggable sets e.g. Clarity | ADR-0006, doc 11 |
| D7 | Docs | Storybook in a separate repo, hosted on a Linux VM | ADR-0007, doc 07 |
| D8 | App hosting | SPA served by Express under pm2; pm2 global on VMs (AGPL) | ADR-0008, doc 12 |
| D9 | Starter init | Zero-dependency Node script, later `npm create` CLI | ADR-0003, doc 08 |

## Still open

| # | Question | Default until answered |
|---|---|---|
| O1 | Primary = brand red (same family as danger), or primary = black with red as accent only? | Primary red; danger is a distinct crimson + always icon + verb (doc 03) |
| O2 | OSS/legal sign-off for pm2 (AGPL-3.0) on servers | Install globally on VMs only |
| O3 | Is there a load balancer / nginx for TLS in front of the VMs? | Assume yes; the Express server also works directly |
| O4 | Nexus raw repo for app release tarballs, or Jenkins artifacts only? | Jenkins artifacts + scp |
