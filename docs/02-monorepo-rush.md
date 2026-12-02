# 02 – Monorepo tooling: Rush + pnpm

## Decision
Use **Microsoft Rush** with **pnpm**. Full reasoning in [ADR-0001](adr/0001-monorepo-rush.md).

Short version:
- **Lerna is ruled out by your Nx constraint.** Lerna is maintained by the Nx team, and Lerna 10.x declares `nx` and `@nx/devkit` as hard dependencies. Any registry/SonarQube problem you have with Nx comes back with Lerna.
- Rush has no Nx dependency, a single committed lockfile, strict dependency isolation (no phantom deps), built-in change files and lockstep versioning, publishing to any registry, and a local build cache. It is designed for exactly this: a handful of published packages maintained by a team over years.
- It is a little more config up front than Lerna, but the config is plain JSON with comments and rarely changes after day one.

## Setup (Phase 0)

```bash
npm install -g @microsoft/rush        # through JFrog
rush init                             # in the empty repo
```

Edit `rush.json`:
```jsonc
{
  "rushVersion": "5.182.1",
  "pnpmVersion": "9.15.9",
  "nodeSupportedVersionRange": ">=22.22.3 <23.0.0 || >=24.15.0 <25.0.0",
  "projectFolderMinDepth": 2,
  "projectFolderMaxDepth": 2,
  "projects": [
    { "packageName": "@gic-forge-kit/tsconfig",          "projectFolder": "tools/tsconfig" },
    { "packageName": "@gic-forge-kit/eslint-config",     "projectFolder": "tools/eslint-config" },
    { "packageName": "@gic-forge-kit/stylelint-config",  "projectFolder": "tools/stylelint-config" },
    { "packageName": "@gic-forge-kit/styles",   "projectFolder": "libraries/styles",   "versionPolicyName": "forge-kit" },
    { "packageName": "@gic-forge-kit/js-utils", "projectFolder": "libraries/js-utils", "versionPolicyName": "forge-kit" },
    { "packageName": "@gic-forge-kit/ngx",      "projectFolder": "libraries/ngx",      "versionPolicyName": "forge-kit", "publishFolder": "dist" },
    { "packageName": "gfk-playground",  "projectFolder": "apps/playground" }
  ]
}
```
> Check the pnpm version range Rush documents as supported at setup time; do not just take the newest pnpm (12.x was current on 2026-12-01).

`common/config/rush/version-policies.json` – the three libraries release together with the same version, so consumers never wonder which `styles` goes with which `ngx`:
```json
[
  { "policyName": "forge-kit", "definitionName": "lockStepVersion", "version": "0.1.0", "nextBump": "minor" }
]
```

JFrog repos used (names are examples – use your org's):

| Repo | Type | Purpose |
|---|---|---|
| `npm-remote` | npm remote | proxy/cache of npmjs.org |
| `npm-local` | npm local | our published `@gic-forge-kit/*` packages |
| `npm-virtual` | npm virtual | `npm-remote` + `npm-local`; **the only URL anybody installs from**; default deployment repo = `npm-local` |
| `frontend-releases-local` | generic local | app release tarballs (doc 12) |
| `gfk-docs-local` | generic local | Storybook builds (doc 07) |

`common/config/rush/.npmrc` – installs go only through JFrog:
```ini
registry=https://<org>.jfrog.io/artifactory/api/npm/npm-virtual/
//<org>.jfrog.io/artifactory/api/npm/npm-virtual/:_authToken=${JFROG_NPM_TOKEN}
always-auth=true
strict-ssl=true
```
`common/config/rush/.npmrc-publish` – publishing to the local repo:
```ini
@gic-forge-kit:registry=https://<org>.jfrog.io/artifactory/api/npm/npm-local/
//<org>.jfrog.io/artifactory/api/npm/npm-local/:_authToken=${JFROG_NPM_TOKEN}
```
Never commit tokens; CI injects `JFROG_NPM_TOKEN`. Developers create a personal identity token in JFrog and put it in their user-level `~/.npmrc` (`jf npm-config` or the "Set Me Up" snippet in the JFrog UI).

`common/config/rush/command-line.json` – as implemented, `test` and `lint` are simple **bulk** commands (run `rush build` first). `build` is overridden only to set `allowWarningsInSuccessfulBuild`, because ng-packagr's builder prints a deprecation warning (move to `@angular/build:library` before 1.0). Phased commands (below) are the upgrade path when the build cache is turned on:
```jsonc
{
  "phases": [
    { "name": "_phase:build", "dependencies": { "upstream": ["_phase:build"] } },
    { "name": "_phase:test",  "dependencies": { "self": ["_phase:build"] } },
    { "name": "_phase:lint",  "dependencies": { "self": [] } }
  ],
  "commands": [
    { "commandKind": "phased", "name": "build", "phases": ["_phase:build"], "enableParallelism": true },
    { "commandKind": "phased", "name": "test",  "phases": ["_phase:build", "_phase:test"], "enableParallelism": true },
    { "commandKind": "phased", "name": "lint",  "phases": ["_phase:lint"], "enableParallelism": true }
  ]
}
```
Each package then defines `_phase:build`, `_phase:test`, `_phase:lint` scripts in its `package.json`.

## Daily commands

| Task | Command |
|---|---|
| Install / after pulling | `rush install` |
| Add a dependency to the current package | `rush add -p <pkg>` (or `--dev`) |
| Build everything | `rush build` |
| Build one package and what it needs | `rush build --to @gic-forge-kit/ngx` |
| Rebuild what depends on a change | `rush build --from @gic-forge-kit/styles` |
| Test / lint | `rush test`, `rush lint` |
| Run a script in the current package | `rushx <script>` |
| Record a change for the changelog | `rush change` |
| Clean everything | `rush purge` |

## Maintainability rules
- Keep `rush.json` the only place projects are listed.
- Pin one version of each shared dev tool via `common/config/rush/common-versions.json` (`ensureConsistentVersions: true`).
- Upgrade Angular in one PR for the whole repo (`ng update` inside `libraries/ngx` and `apps/*`, then `rush update`).
- Rush itself: bump `rushVersion` in `rush.json`; everybody gets it automatically via `install-run-rush.js` in CI.

## Fallback
If Rush ever proves too heavy, the same layout works with plain **pnpm workspaces + Changesets** (also Nx-free). Package folders and scripts stay the same; only `rush.json`/`common/config` would be replaced.
