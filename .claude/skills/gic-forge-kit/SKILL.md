---
name: gic-forge-kit
description: Continue work on GIC Forge Kit (Rush monorepo gic-forge-kit + gic-forge-kit-docs + gic-forge-kit-starter). Use when picking up this project in a new session or account, moving it into the organisation (JFrog, Jenkins, Bitbucket, SonarQube, pm2 VMs), troubleshooting rush install/build there, adding or changing a component, or preparing a release.
---

# GIC Forge Kit – how to continue

`rush <command>` below means `node common/scripts/install-run-rush.js <command>` (run from `gic-forge-kit/`) unless Rush is installed globally.

## 1. Orient yourself first
1. Read `CLAUDE.md` (hard rules), then `docs/16-status-and-handoff.md` (state, next steps, open questions, lessons learned). `docs/00-plan-and-roadmap.md` is the plan; `docs/` is the spec.
2. Find the three repos. They are siblings: `gic-forge-kit/`, `gic-forge-kit-docs/`, `gic-forge-kit-starter/`. If a sibling is missing, ask the owner where it is.
3. Check the baseline before changing anything:
   ```bash
   node --version            # 22.22.3+ or 24.15+
   git status                # in each repo
   node common/scripts/install-run-rush.js install && node common/scripts/install-run-rush.js build \
     && node common/scripts/install-run-rush.js lint && node common/scripts/install-run-rush.js test
   ```
   Report results with exact errors. Never install Rush globally – `install-run-rush.js` fetches the pinned version.
4. Ask the owner which next step from doc 16 they want. Default order: organisation smoke test → components → full move → 1.0.

## 2. Organisation smoke test / move
- Follow "Organisation smoke test" in doc 16, then the checklist in `docs/13-trial-and-move-to-org.md`.
- Registry config: `common/config/rush/.npmrc` (install), `.npmrc-publish` (publish), `.npmrc` in docs and starter. Tokens come from `JFROG_NPM_TOKEN` or the user's `~/.npmrc` – never write a token into the repo.
- Organisation values you must ask for, never invent: JFrog URL and repo names, Jenkins tool names and credential IDs, VM hostnames, SonarQube project keys, Bitbucket URLs.
- Jenkins: `Jenkinsfile` in the monorepo root; first run with `SONAR` and `PUBLISH_NEXT` off.
- Things to change at the move: `repository.url` in `libraries/*/package.json` and `tools/create-app/package.json`; `DEFAULT_TEMPLATE` in `tools/create-app/index.mjs`; vendor tarballs → registry versions (doc 13 step 4).

## 3. Adding or changing a component (definition of done: doc 00)
1. Code in `libraries/ngx/<name>/` (`<name>.ts`, `public-api.ts`); standalone, OnPush, signal inputs, tokens only (`var(--gfk-…)`), `gfk-*` selectors, `Gfk*` symbols. Visual CSS goes in `libraries/styles/src/components/` (the CSS framework must work without Angular).
2. New entry point → add `"./<name>": "./<name>/public-api.ts"` to `exports` in `libraries/ngx/package.json`.
3. `<name>.spec.ts`: behaviour, keyboard, ARIA, and a final `it('has no axe violations', …)` using `expectNoAxeViolations` from `../test/axe`.
4. `rush build && rush lint && rush test` – coverage must stay ≥ 85%.
5. Docs repo: story in `src/components/*.stories.ts` and a guide page `src/components/<Name>.mdx` (when to use / not, example, accessibility, API). Verify every claim and icon name against the source.
6. `rush change` (lock-step: the comment matters, the type is informational).
7. Repack and `npm run sync-kit` in docs and starter; build both.
8. Update docs (`docs/06-library-ngx.md` backlog, doc 16) in the same change.

## 4. Releasing
Rules in `docs/14-versioning-and-support.md`. Set `nextBump` in `common/config/rush/version-policies.json` before releasing; 1.0.0 uses `--override-bump major`. Releasing and publishing are the owner's decision – prepare, don't run.

## 5. Working rules
- Ask before pushing, publishing, enabling hosting or anything visible outside the repo.
- Commit messages: conventional (`feat(ngx): …`, `fix(styles): …`, `docs: …`).
- Fix root causes (warnings, failing tests) instead of loosening checks.
- Keep doc 16 current when the state, next steps or open questions change.
