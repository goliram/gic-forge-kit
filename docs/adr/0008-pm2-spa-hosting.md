# ADR-0008: Serve SPAs with pm2 + a small Express server

- Status: Accepted (2026-12-01)

Apps (and the docs site) run under pm2 in cluster mode with `server/server.mjs` (Express 5). The server adds SPA fallback, correct caching, security headers, `/health`, runtime `/config.json` from env (build once, deploy everywhere), runtime base path and an optional API proxy – things `pm2 serve --spa` alone does not cover.
pm2 is AGPL-3.0, so it is installed globally on servers and kept out of every `package.json`.
