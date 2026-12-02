# ADR-0003: Starter template initialised by a Node script, later a `create` CLI

- Status: Accepted (init script 2026-12-01; `@gic-forge-kit/create-app` 2026-12-02)
- Date: 2026-12-01

## Decision
Ship `scripts/init.mjs` (zero dependencies, Node built-ins only) in the Bitbucket starter, run as `npm run init`. In a second step publish `@gic-forge-kit/create-app` so `npm create @gic-forge-kit/app@latest` clones and runs the same init.

## Why not a shell script
- Windows developers: bash is not guaranteed; PowerShell would need a second script.
- `sed -i` behaves differently on macOS (BSD) and Linux (GNU).
- Editing JSON (package.json, angular.json) with sed is fragile; Node edits it safely with `JSON.parse`.
- Node is already required for Angular, so it adds nothing to install.
- The script can be unit tested and run non-interactively in CI (`--name … --yes`).
