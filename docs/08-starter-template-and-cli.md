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
├── .npmrc                     # JFrog npm virtual repo (only registry)
├── .nvmrc                     # 24
├── angular.json               # project name: __PROJECT_NAME__
├── package.json               # name/description placeholders, "init" script
├── sonar-project.properties   # sonar.projectKey=__PROJECT_NAME__
├── Jenkinsfile                # build, test, sonar, package, deploy with pm2 (doc 09)
├── ecosystem.config.cjs       # pm2 apps definition (doc 12)
├── server/
│   ├── package.json           # server-only deps: express, compression, helmet, http-proxy-middleware
│   └── server.mjs             # serves the built SPA: SPA fallback, cache headers, /health, /config.json, optional /api proxy
├── public/config.json         # local-dev runtime config (same shape the server generates)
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
| `__PORT__` | `8080` | ecosystem.config.cjs |
| `__BASE_PATH__` | `/` or `/trade-portal/` | ecosystem.config.cjs (runtime base href) |
| `__PM2_INSTANCES__` | `2` | ecosystem.config.cjs |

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
  ? Server port for pm2: 8080
  ? Base path the app is served under: /
  ? pm2 instances (number or "max"): 2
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
4. Update `angular.json` project key and `prefix`; update ESLint selector prefix rule; set the pm2 app name, port, base path and instances in `ecosystem.config.cjs`.
5. Optionally `rm -rf .git && git init && git add -A && git commit -m "chore: initialise from gic-forge-kit-starter vX.Y.Z"`, set `origin`.
6. Optionally run `npm install` (through the JFrog `.npmrc`).
7. Delete `scripts/init.mjs`, `init.config.json`, and the `init` npm script; print next steps.
8. Write `.gfk-starter.json` with the template version used (helps future upgrade tooling).

## npm scripts in the starter

| Script | Does |
|---|---|
| `npm start` | `ng serve` (dev, hot reload) |
| `npm run build` | production build → `dist/<name>/browser` |
| `npm test` / `npm run lint` | Vitest / ESLint + Stylelint |
| `npm run serve:prod` | build + `node server/server.mjs` – the exact production server, no pm2 needed |
| `npm run pm2:start` | `pm2 start ecosystem.config.cjs` (uses the pm2 already on the machine) |
| `npm run pm2:logs` / `pm2:stop` | convenience wrappers |
| `npm run package` | creates `release/<name>-<version>.tgz` (dist + server + ecosystem); Jenkins uploads it to JFrog Artifactory |

## Step 3 – `npm create @gic-forge-kit/app`

Implemented in the monorepo as `tools/create-app` (`@gic-forge-kit/create-app`, zero dependencies, released in lockstep with the libraries):
```bash
npm create @gic-forge-kit/app@latest trade-portal -- --title "Trade Portal" --description "…"
```
It clones the starter (`git clone --depth 1 --branch <ref>`, default `main`), drops the template's git history, and runs the **starter's own `scripts/init.mjs`** in the new folder with the remaining options. Questions, validation and file edits therefore live only in the starter; the folder name is the default `--name`, and a fresh git history is created when git has an identity (`--no-git` to skip). `--template <url|local folder>` and `--ref <branch|tag>` choose another template; see `tools/create-app/README.md`.

The default template URL and ref are constants at the top of `tools/create-app/index.mjs`. At 1.0, set the ref to the release tag (`v1.0.0`) so each create-app version installs the matching starter. If init gains an option that takes a value, add it to `initOptions` in the same file.

## Keeping the template current
- The starter pins `@gic-forge-kit/*` to the latest minor (`^x.y.0`); a pipeline in the monorepo opens a PR on the starter after each release.
- Tag starter releases to match library releases (`v1.4.0`).
