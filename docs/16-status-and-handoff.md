# 16 – Status and handoff (2026-12-03)

Where the project stands, what is left, and what we learned on the way. Update this file when something here changes.

## The three repositories

| Folder | What | Trial remote |
|---|---|---|
| `gic-forge-kit/` | Rush monorepo: `libraries/styles`, `libraries/js-utils`, `libraries/ngx`, `tools/create-app`, `apps/playground`, all design docs (`docs/`), ADRs | github.com/goliram/gic-forge-kit |
| `gic-forge-kit-docs/` | Storybook site: foundations, CSS-only usage, one guide page per component, patterns, js-utils | github.com/goliram/gic-forge-kit-docs → https://goliram.github.io/gic-forge-kit-docs/ |
| `gic-forge-kit-starter/` | Angular app template: `npm run init`, Express + pm2 production server, `Jenkinsfile` | github.com/goliram/gic-forge-kit-starter |

Docs and starter install the libraries from `.tgz` files in their `vendor/` folder (no registry during the trial). After a library change: `rush build`, `rush publish --pack --include-all --publish --release-folder dist-packages` in the monorepo, then `npm run sync-kit` in docs and starter.

## State

- Version **0.1.0**, not released, not published to any registry. Pending change files in `common/changes/` describe everything since 0.1.0 (summarised in doc 15).
- GitHub Actions green in all three repos; docs deployed to GitHub Pages.
- Monorepo: `rush build`, `rush lint`, `rush test` pass with **no warnings** (warnings fail the build). 86 ngx tests + styles, js-utils and create-app tests; ngx line coverage 93.8%, every component ≥ 85% (run fails below 85% overall).
- Every ngx component: unit tests ending with an axe check (`libraries/ngx/test/axe.ts`), a story and a guide page in the docs repo.
- Starter: build, tests, `test:server`, `test:init` pass; `npm create @gic-forge-kit/app` (tools/create-app) creates, installs and builds an app in ~20 s.

### Done in this phase (2026-12-02/03)
- ngx core source restored to git (a `lib/` rule in `.gitignore` had hidden `libraries/ngx/src/lib`); rule now scoped to package roots.
- GIC app palette adopted with AA-safe shades, warning with dark text, new `--gfk-color-link` (ADR-0010).
- Trial cleanup: ngx lint config, styles README, repository URLs, GitHub Actions on Node 24 versions, CSS-only font fix in docs.
- Tests + axe for every component; data table filter cells changed `<th>` → `<td>` (axe finding).
- ngx builds with `@angular/build:library` (ng-packagr removed); same published files.
- 17 component guide pages in Storybook.
- `@gic-forge-kit/create-app` (doc 08 step 3).
- Doc 14 (versioning, releases, support – *proposed*), doc 15 (migration 0.1 → 1.0).
- Monorepo `Jenkinsfile` and `sonar-project.properties` per package.

## Next steps (in order)

1. **Organisation smoke test** – the owner moves the three repos to the organisation and checks that Rush works there before any new feature work. See "Organisation smoke test" below.
2. **New components** from the backlog in doc 06 (or what the apps need first), following the definition of done in doc 00.
3. **Full move to the organisation** – doc 13 checklist (JFrog publish, vendor tarballs → registry versions, Jenkins jobs, docs on the VM, SonarQube). Last priority until the smoke test passes.
4. **1.0.0** – owner's decision; needs the registry (step 3). Command in doc 14.

### Open questions for the owner
- **"Select" colour** `#D35400` from the old GIC palette: what is it used for? Not adopted yet (ADR-0010).
- **Doc 14 placeholders:** question channel, bug tracker, owning team; confirm cadence, support window and triage targets.
- **Organisation values:** JFrog URL and repo names, Jenkins tool names and credential IDs, VM hostnames, SonarQube project keys.

### Known gaps
- Docs repo has no `Jenkinsfile` yet (pipeline described in doc 09 §2).
- `create-app` default template is the GitHub trial URL (`DEFAULT_TEMPLATE` in `tools/create-app/index.mjs`) – change to Bitbucket at the move.
- Coverage threshold is enforced overall, not per component (the Angular builder supports overall or per file only); check per-component numbers in review.

## Organisation smoke test

On an organisation machine (and then a Jenkins agent):

```bash
node --version                                    # must be 22.22.3+ or 24.15+
cd gic-forge-kit
# point common/config/rush/.npmrc at the JFrog npm virtual repo (doc 13 step 2, doc 02);
# token via the JFROG_NPM_TOKEN environment variable or ~/.npmrc, never committed
node common/scripts/install-run-rush.js install   # downloads the pinned Rush 5.182.1 + pnpm 9.15.9 itself
node common/scripts/install-run-rush.js build
node common/scripts/install-run-rush.js lint
node common/scripts/install-run-rush.js test
```

Rush does **not** need to be installed anywhere. Likely failures and where to look:

| Symptom | Likely cause |
|---|---|
| "Your dev environment is running Node.js version …" | Node too old – upgrade (nvm/fnm/Jenkins NodeJS tool) |
| 401/403 during install | Token missing or wrong scope; check `.npmrc` auth line matches the registry URL exactly |
| 404 for `@microsoft/rush` or `pnpm` | JFrog virtual repo does not proxy npmjs, or the remote is blocked |
| `@esbuild/…`, `lmdb`, `@parcel/watcher` download or postinstall errors | Platform binaries blocked by proxy/remote repo (doc 09, JFrog section) |
| `SELF_SIGNED_CERT_IN_CHAIN` | Corporate TLS inspection – set `cafile` / `NODE_EXTRA_CA_CERTS` to the org CA |

Then run the Jenkins job once with `SONAR` and `PUBLISH_NEXT` off.

## Lessons learned (read before changing things)

- **`.gitignore`**: generic rules like `lib/` hid source folders once. After adding files, check `git status` shows them.
- **Rush fails on warnings** for `build` (default). Fix the warning; don't allow warnings.
- **Lock-step versions**: the release bump comes from `nextBump` in `common/config/rush/version-policies.json`, not from change-file types (doc 14).
- **New ngx entry point** = folder at `libraries/ngx` root + a line in `exports` in `libraries/ngx/package.json` + `public-api.ts`.
- **Tests**: end each ngx spec with `expectNoAxeViolations()`. Colour contrast is off in axe (happy-dom has no styles; the token build checks AA). Don't assert full `className` strings – Angular does not keep class order; compare sorted `classList`.
- **Icons**: `gfk:*` names are the library's internal aliases (e.g. `gfk:close`, `gfk:inbox`). Apps and docs examples use Material Symbols names (`home`, `settings`).
- **Docs and code must agree** (CLAUDE.md). When an API or behaviour changes, update the guide page in the docs repo and doc 0x in the same change; verify claims against the source.
- **Pushing workflow files** to GitHub needs a token with the `workflow` scope.
- **create-app**: if `scripts/init.mjs` in the starter gains an option that takes a value, add it to `initOptions` in `tools/create-app/index.mjs`.
- **Git identity**: the starter's `--git-init` commits, so it needs `git config user.email`; create-app skips git init when it is missing.
- **macOS shell** is zsh: word splitting and `=` at line start behave differently from bash – use `bash -c` for loops over lists.

## Verifying everything

```bash
# monorepo
node common/scripts/install-run-rush.js install && node common/scripts/install-run-rush.js build \
  && node common/scripts/install-run-rush.js lint && node common/scripts/install-run-rush.js test
# docs repo
npm ci && npm run build-storybook
# starter
npm ci && npm run build && npm test && npm run test:server && npm run test:init
```
