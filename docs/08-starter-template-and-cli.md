# 08 – Starter template & init CLI

## Recommendation: Node CLI, not a shell script

| | Shell script (`init.sh`) | Node script / CLI (`init.mjs`) |
|---|---|---|
| Windows developers | Needs Git Bash/WSL; PowerShell needs a 2nd script | Works everywhere Node runs (already required for Angular) |
| Editing `package.json`, `angular.json` | `sed` on JSON – fragile; `sed -i` differs macOS vs Linux | `JSON.parse` / `JSON.stringify` – safe |
| Prompts & validation | `read` – basic | `node:readline/promises` – validation, defaults, retries |
| Non-interactive (CI) | Possible | `node:util parseArgs` → `--name x --description y --yes` |
| Testable | Hard | Unit tests with Vitest |
| Extra dependencies | none | none (Node built-ins only) |

**Decision (ADR-0003):** a zero-dependency Node script in the template now; publish it as `@gic-forge-kit/create-app` later so devs can skip the manual clone.

## Step 1 – Template repo on Bitbucket: `gic-forge-kit-starter`

```
gic-forge-kit-starter/
├── .npmrc                     # Nexus registry, @gic-forge-kit scope
├── .nvmrc                     # 24
├── angular.json               # project name: __PROJECT_NAME__
├── package.json               # name/description placeholders, "init" script
├── sonar-project.properties   # sonar.projectKey=__PROJECT_NAME__
├── bitbucket-pipelines.yml    # install, lint, test, build, sonar
├── README.md                  # __PROJECT_TITLE__ / __PROJECT_DESCRIPTION__
├── scripts/
│   ├── init.mjs               # the initializer
│   └── init.config.json       # which files/placeholders to replace
└── src/
    ├── index.html             # <title>__PROJECT_TITLE__</title> + theme pre-paint snippet
    ├── styles.scss
    ├── app/
    │   ├── app.config.ts      # provideGfk(), router, http
    │   ├── app.routes.ts
    │   ├── layout/shell.ts    # App shell pattern (top bar, side nav)
    │   └── pages/home, example-form, example-table   # copied from Patterns
    └── environments/
```

Placeholders (all uppercase, double underscores, easy to grep):

| Placeholder | Example value | Used in |
|---|---|---|
| `__PROJECT_NAME__` | `trade-portal` (kebab-case, validated) | package.json, angular.json, sonar, pipelines |
| `__PROJECT_TITLE__` | `Trade Portal` | index.html, README, top bar |
| `__PROJECT_DESCRIPTION__` | free text | package.json, README |
| `__APP_PREFIX__` | `tp` (Angular selector prefix) | angular.json, eslint config |
| `__TEAM__` / `__AUTHOR__` | `Markets IT` | package.json, README |
| `__REPO_URL__` | Bitbucket URL | package.json `repository`, README badges |

## Step 2 – `npm run init` flow

```
$ git clone https://bitbucket.<org>/scm/gfk/gic-forge-kit-starter.git trade-portal
$ cd trade-portal
$ npm run init

  GIC Forge Kit – new project
  ? Project name (kebab-case): trade-portal
  ? Display title: Trade Portal
  ? Description: Internal portal for trade bookings
  ? Angular selector prefix: tp
  ? Team / author: Markets IT
  ? New Bitbucket repo URL (optional): https://bitbucket.<org>/scm/mkt/trade-portal.git
  ? Re-initialise git history? (Y/n) Y
  ? Install dependencies now? (Y/n) Y

  ✔ Updated 9 files
  ✔ Renamed project in angular.json
  ✔ Fresh git repo, remote "origin" set
  ✔ npm install
  ✔ Removed init script
  Next: npm start
```

What `init.mjs` does, in order:
1. Refuse to run if already initialised (no placeholders left) – idempotency guard.
2. Collect answers (prompts, or `--name`, `--title`, `--description`, `--prefix`, `--team`, `--repo`, `--yes` flags). Validate: npm package name rules, prefix `^[a-z][a-z0-9]{1,5}$`.
3. Replace placeholders in the files listed in `init.config.json`; JSON files edited as objects, others as text.
4. Update `angular.json` project key and `prefix`; update ESLint selector prefix rule.
5. Optionally `rm -rf .git && git init && git add -A && git commit -m "chore: initialise from gic-forge-kit-starter vX.Y.Z"`, set `origin`.
6. Optionally run `npm install` (through Nexus `.npmrc`).
7. Delete `scripts/init.mjs`, `init.config.json`, and the `init` npm script; print next steps.
8. Write `.gfk-starter.json` with the template version used (helps future upgrade tooling).

## Step 3 (later) – `npm create @gic-forge-kit/app`

Publish `@gic-forge-kit/create-app` to Nexus (it can live in the Rush monorepo under `tools/create-app`):
```bash
npm create @gic-forge-kit/app@latest trade-portal -- --title "Trade Portal" --description "…"
```
It does `git clone --depth 1 --branch <release-tag>` of the starter from Bitbucket (or downloads the tagged archive), then runs the same init logic (shared module). Developers no longer need to know the template URL.

## Keeping the template current
- The starter pins `@gic-forge-kit/*` to the latest minor (`^x.y.0`); a pipeline in the monorepo opens a PR on the starter after each release.
- Tag starter releases to match library releases (`v1.4.0`).
