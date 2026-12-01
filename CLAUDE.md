# CLAUDE.md – GIC Forge Kit

Read `README.md` and `docs/00-plan-and-roadmap.md` first. The docs folder is the spec; when code and docs disagree, fix one of them in the same change.

## Hard rules
- Monorepo tool is **Rush + pnpm**. Do NOT add Nx, Lerna (Lerna depends on Nx) or Turborepo.
- All packages are scoped `@gic-forge-kit/*`. Prefixes: CSS custom properties `--gfk-*`, CSS classes `gfk-*`, Angular selectors `gfk-*`, Angular symbols `Gfk*`.
- `styles` and `js-utils` must have **zero runtime dependencies**. `ngx` lists them as **peerDependencies**.
- No hard-coded colors, font sizes, spacing or radii in component code. Use tokens (`var(--gfk-…)`).
- Font is Noto Sans; base body size is 14px (`--gfk-font-size-base: 0.875rem`). Do not set `html { font-size }`.
- Angular: standalone components, `ChangeDetectionStrategy.OnPush`, signal APIs (`input()`, `output()`, `model()`, `computed()`), zoneless-compatible, no `NgModule`s.
- Every component ships with: unit tests (Vitest), a Storybook story + MDX doc, keyboard support, and passes axe checks.
- All installs go through the Nexus registry configured in `common/config/rush/.npmrc`.

## Commands
- `rush install` – install deps
- `rush build` – build everything in dependency order
- `rush test` / `rush lint` – custom phased commands
- `rushx <script>` – run a package script inside a project folder
- `rush change` – required before a PR that touches a published package
- `rushx storybook` in `apps/docs` – run the docs site
