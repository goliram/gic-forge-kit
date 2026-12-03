# CLAUDE.md – GIC Forge Kit

Read `README.md`, `docs/00-plan-and-roadmap.md` and `docs/16-status-and-handoff.md` (current state, next steps, lessons learned) first. The `gic-forge-kit` skill in `.claude/skills/` has the step-by-step workflows. The docs folder is the spec; when code and docs disagree, fix one of them in the same change.

## Hard rules
- Monorepo tool is **Rush + pnpm**. Do NOT add Nx, Lerna (Lerna depends on Nx) or Turborepo.
- All packages are scoped `@gic-forge-kit/*`. Prefixes: CSS custom properties `--gfk-*`, CSS classes `gfk-*`, Angular selectors `gfk-*`, Angular symbols `Gfk*`.
- `styles` and `js-utils` must have **zero runtime dependencies**. `ngx` lists them as **peerDependencies**.
- No hard-coded colors, font sizes, spacing or radii in component code. Use tokens (`var(--gfk-…)`).
- All token values come from `libraries/styles/gfk.config.json`. Never hand-edit generated token files.
- Light theme (Apple-style) is the default; dark (neon, eye-comfort) only by user choice. Both must pass WCAG AA.
- Uses `@angular/cdk` and `@angular/aria` for behaviour; consumers never import them directly.
- Icons go through `GfkIconRegistry`; components use `gfk:*` aliases, never a set's icon name directly.
- Storybook stories live in the separate `gic-forge-kit-docs` repo, not here.
- CI is Jenkins (`Jenkinsfile`). App release tarballs go to JFrog Artifactory. pm2 is already on the servers: ship `ecosystem.config.cjs`, never add pm2 to a `package.json`.
- Primary colour is blue; brand red is `accent` only (never for buttons).
- Font is Noto Sans; base body size is 14px (`--gfk-font-size-base: 0.875rem`). Do not set `html { font-size }`.
- Angular: standalone components, `ChangeDetectionStrategy.OnPush`, signal APIs (`input()`, `output()`, `model()`, `computed()`), zoneless-compatible, no `NgModule`s.
- Every component ships with: unit tests (Vitest), a Storybook story + MDX doc, keyboard support, and passes axe checks.
- JFrog Artifactory is the only registry: all installs go through the npm virtual repo in `common/config/rush/.npmrc`; libraries publish to the JFrog npm local repo; app tarballs and docs builds go to JFrog generic repos. No Nexus.

## Layout
- `libraries/styles` – `gfk.config.json` (single source) → `scripts/build-tokens.mjs` → `dist/css/tokens.css`; SCSS in `src/` → `dist/css/gfk.css`.
- `libraries/js-utils` – one module per file in `src/`, tests in `test/` (Vitest + happy-dom), tsup build.
- `libraries/ngx` – core entry in `src/` (`@gic-forge-kit/ngx`); secondary entry points are folders at the package root listed in `exports` in `package.json` (`button/` → `@gic-forge-kit/ngx/button`). A new entry point needs an `exports` line. Built with `@angular/build:library` to `dist/` (Rush `publishFolder`). Specs end with an `expectNoAxeViolations()` check (`test/axe.ts`).
- `apps/playground` – manual test app (imports ngx from `libraries/ngx/dist` via tsconfig paths).
- Docs (Storybook) and the starter template are separate repos: `gic-forge-kit-docs`, `gic-forge-kit-starter`.

## Commands
- `rush install` – install deps
- `rush build` – build everything in dependency order (`rush build -t @gic-forge-kit/ngx` for one package and its deps)
- `rush test` / `rush lint` – bulk commands (build first)
- `rushx <script>` – run a package script inside a project folder (e.g. `rushx test` in `libraries/ngx`)
- `rush publish --pack --include-all --publish --release-folder dist-packages` – tarballs for the docs/starter repos (`npm run sync-kit` there)
- `cd apps/playground && npx ng serve` – try components in a real app
- `rush change` – required before a PR that touches a published package
