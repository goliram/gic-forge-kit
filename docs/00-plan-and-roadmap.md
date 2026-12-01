# 00 – Plan & Roadmap

## Goals
1. One design language for GIC apps: one set of tokens, themes, fonts (Noto Sans) and component behaviour.
2. Three independently consumable packages: `@gic-forge-kit/styles`, `@gic-forge-kit/js-utils`, `@gic-forge-kit/ngx`.
3. Living documentation in Storybook, covering single components **and** multi-component patterns.
4. A starter template on Bitbucket so a new app is running in minutes.
5. Works inside the org's constraints: Nexus as the only registry, SonarQube quality gates, no Nx.

## Non-goals (for v1)
- React/Vue wrappers (the CSS + js-utils layer keeps that possible later).
- Charts, rich-text editor, full data grid (virtual scroll, column pinning). The v1 table is a simple one.
- Public npmjs publishing.

## Phases

| # | Phase | Deliverables | Exit criteria |
|---|---|---|---|
| 0 | **Decisions & scaffolding** | Rush repo, pnpm via Nexus, shared tsconfig/eslint/stylelint/prettier, 3 empty packages + docs app, CI skeleton | `rush install && rush build` is green in CI; Sonar receives an analysis |
| 1 | **Design tokens** | Token JSON (DTCG format), Style Dictionary build → CSS vars / SCSS / TS; light + dark themes; Noto Sans wired; type, spacing, radius, shadow, motion, z-index scales | Foundations pages in Storybook; contrast test passes for every text/background pair |
| 2 | **styles core** | Cascade layers, reset, base typography, focus ring, utilities, component CSS for Button family | Plain-HTML button demo matches Figma/spec in both themes |
| 3 | **js-utils core** | dom, a11y, keyboard, theme, format, id, events modules; 90% coverage | Published `0.x` to Nexus hosted repo |
| 4 | **ngx foundation** | Library workspace, secondary entry points, `provideGfk()`, theme service, Wave A components (actions & display) | Each component: tests, story, MDX, axe clean |
| 5 | **ngx forms & overlays** | Wave B (forms, CVA + signal forms) and Wave C (overlays, feedback) | Form pattern + dialog pattern docs done |
| 6 | **ngx navigation & data** | Wave D (tabs, table, pagination, app shell…) | App shell + data table patterns done |
| 7 | **Storybook docs site** | Foundations, components, patterns, "Getting started", changelog page; static build hosted internally | Docs deployed from `main` automatically |
| 8 | **Starter template** | Bitbucket repo `gic-forge-kit-starter` + `npm run init` script; later `npm create @gic-forge-kit/app` | New dev goes from clone to running app with their name in < 5 minutes |
| 9 | **1.0 release** | Versioning policy, migration notes, support process | `1.0.0` of all three packages published in lockstep |

Phases 1–3 can run in parallel once Phase 0 is done. Storybook (Phase 7) starts in Phase 1 for foundations and grows with each wave; it is listed separately only for the "publish the site" work.

## Definition of done (per component)
- [ ] Uses only tokens; looks right in light, dark, and compact density
- [ ] Keyboard: full operation, visible `:focus-visible` ring, correct tab order
- [ ] ARIA roles/states per WAI-ARIA APG; passes `@storybook/addon-a11y` (axe) with zero violations
- [ ] Signal inputs/outputs; OnPush; works zoneless
- [ ] Unit tests ≥ 85% lines for the component; interaction tests in Storybook for complex ones
- [ ] Story with controls for every input + MDX page: when to use / when not, anatomy, variants, a11y notes, API table
- [ ] Rush change file added

## Decisions still open (need an answer from you)
| # | Question | Recommendation |
|---|---|---|
| Q1 | "Everything from scratch": may we use `@angular/cdk` (overlay, a11y, focus trap) and `@angular/aria` (headless accessible primitives)? They are unstyled behaviour, from the Angular team. | **Yes.** All visuals are ours; re-implementing overlay positioning and keyboard/ARIA behaviour is months of work and a common source of a11y bugs. |
| Q2 | GIC brand palette (primary/secondary hex values) | Placeholder palette in doc 03 until brand values are supplied |
| Q3 | CI system: Bitbucket Pipelines or Jenkins? | Doc 09 gives Bitbucket Pipelines; Jenkins is a direct translation |
| Q4 | Icon set: own SVG set, or an open set (e.g. Lucide/Material Symbols) through Nexus? | Start with an open SVG set bundled as an icon registry; swap later |
| Q5 | Where to host the Storybook static site (internal Nginx, S3, Bitbucket-hosted)? | Any static host; build output is plain files |
