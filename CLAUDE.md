# CLAUDE.md – GIC Forge Kit

Read `README.md` and `docs/00-plan-and-roadmap.md` first. The docs folder is the spec; when code and docs disagree, fix one of them in the same change.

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

## Commands
- `rush install` – install deps
- `rush build` – build everything in dependency order
- `rush test` / `rush lint` – custom phased commands
- `rushx <script>` – run a package script inside a project folder
- `rush change` – required before a PR that touches a published package
- `rushx start` in `apps/playground` – manual testing app
