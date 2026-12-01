# ADR-0008: Serve SPAs with pm2 + a small Express server

- Status: Accepted (2026-12-01)

Apps (and the docs site) run under pm2 in cluster mode with `server/server.mjs` (Express 5). The server adds SPA fallback, correct caching, security headers, `/health`, runtime `/config.json` from env (build once, deploy everywhere), runtime base path and an optional API proxy – things `pm2 serve --spa` alone does not cover.
pm2 is already installed on the servers and TLS is terminated by the org load balancer; the template only ships `ecosystem.config.cjs` + the server. pm2 is not a project dependency.
