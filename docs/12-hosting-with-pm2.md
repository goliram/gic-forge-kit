# 12 – Hosting the SPA with pm2

Applied to every app made from the starter, and to the Storybook docs site.

## How it fits together

```
 Browser ──► (org load balancer / nginx, TLS – if present) ──► VM :8080
                                                              │
                                                pm2 (cluster mode, N instances)
                                                              │
                                                    server/server.mjs (Express 5)
                                   ┌──────────────┬───────────┴───────┬──────────────────┐
                                   ▼              ▼                   ▼                  ▼
                           static files from   /config.json       /health           /api/* proxy
                           dist/<name>/browser  (built from env)   (for LB / pm2)     (optional, avoids CORS)
                           + SPA fallback to index.html
```

## pm2 licence note (important for Nexus IQ)
`pm2` (7.1.x) is **AGPL-3.0**. Running it as a process manager does not put AGPL obligations on our app, but Nexus IQ policies often flag AGPL. So:
- pm2 is **installed globally on the VMs** (`npm i -g pm2` once, via Nexus) and on developer machines if they want it.
- It is **not** in any `package.json`, so it never appears in app dependency scans. Get a one-time approval from your OSS/legal team for using pm2 on servers.
- `npm run serve:prod` runs the same server without pm2 for local checks.

## `server/server.mjs` responsibilities
1. **Static files** from `dist/<name>/browser`:
   - hashed files (`*.[hash].js|css`, fonts, `/assets/gfk-icons/**`) → `Cache-Control: public, max-age=31536000, immutable`
   - `index.html`, `config.json` → `Cache-Control: no-cache`
2. **SPA fallback**: any GET that accepts `text/html` and is not a file → `index.html` (deep links like `/orders/42` work after refresh).
3. **Runtime base path**: `BASE_PATH` env (e.g. `/trade-portal/`) mounts the app there and rewrites `<base href>` in `index.html` once at start-up. One build works under any path.
4. **Runtime config**: `GET /config.json` built from `APP_*` env vars (e.g. `APP_API_BASE_URL`, `APP_ENV_NAME`, `APP_FEATURE_FLAGS`). The Angular app loads it in `provideAppInitializer` before bootstrapping routes. **The same build artifact is promoted DEV → UAT → PROD**; only pm2 env changes.
5. **Security headers** with `helmet` (CSP allowing self + configured API origins, `frame-ancestors 'none'`, HSTS when behind TLS), `compression` (gzip/brotli).
6. **`/health`** → `200 {"status":"ok","version":"1.4.0"}` for load balancers and monitoring.
7. **Optional API proxy** (`http-proxy-middleware`): `/api/*` → `API_PROXY_TARGET`, only enabled when the env var is set.
8. Graceful shutdown on `SIGINT`/`SIGTERM` so `pm2 reload` is zero-downtime.

Dependencies (in `server/package.json`, from Nexus): `express` 5.x, `compression`, `helmet`, `http-proxy-middleware` – all MIT.

## `ecosystem.config.cjs`

```js
module.exports = {
  apps: [
    {
      name: '__PROJECT_NAME__',
      cwd: __dirname,
      script: 'server/server.mjs',
      exec_mode: 'cluster',
      instances: '__PM2_INSTANCES__',          // e.g. 2 or 'max'
      max_memory_restart: '300M',
      kill_timeout: 5000,
      listen_timeout: 8000,
      time: true,
      merge_logs: true,
      out_file:   '/var/log/pm2/__PROJECT_NAME__.out.log',
      error_file: '/var/log/pm2/__PROJECT_NAME__.err.log',
      env: {                                    // pm2 start ecosystem.config.cjs
        NODE_ENV: 'development', PORT: '__PORT__', BASE_PATH: '__BASE_PATH__',
        APP_ENV_NAME: 'DEV', APP_API_BASE_URL: 'http://localhost:3000/api',
      },
      env_uat: {                                // --env uat
        NODE_ENV: 'production', PORT: '__PORT__', BASE_PATH: '__BASE_PATH__',
        APP_ENV_NAME: 'UAT', APP_API_BASE_URL: 'https://uat-api.<org>/…',
      },
      env_production: {                         // --env production
        NODE_ENV: 'production', PORT: '__PORT__', BASE_PATH: '__BASE_PATH__',
        APP_ENV_NAME: 'PROD', APP_API_BASE_URL: 'https://api.<org>/…',
      },
    },
  ],
};
```
Secrets do **not** go in this file; put them in the VM's environment or a file outside the repo and reference via `env_file`/shell.

> Verify in Phase 8 that pm2 7 cluster mode loads the ESM `server.mjs` directly; if not, add a 2-line `server/index.cjs` that does `import('./server.mjs')`.

## VM layout & deployment (done by Jenkins, doc 09)

```
/opt/apps/<name>/
├── releases/1.4.0/   (dist/, server/, ecosystem.config.cjs, package.json)
├── releases/1.4.1/
└── current → releases/1.4.1
```
Deploy steps:
1. Copy `release/<name>-<version>.tgz` to the VM (scp, or download from a Nexus **raw** repo).
2. Extract into `releases/<version>/`, `npm ci --omit=dev` in `server/` (through Nexus).
3. Switch `current` symlink.
4. `pm2 startOrReload /opt/apps/<name>/current/ecosystem.config.cjs --env production --update-env`
5. `pm2 save`
6. Smoke test `curl -f http://localhost:<port><base>/health`.

Rollback: point `current` at the previous release and repeat step 4.

One-time VM setup: Node 24 LTS, `npm i -g pm2`, `pm2 startup systemd` (start on boot), `pm2 install pm2-logrotate`, a `deploy` user owning `/opt/apps` and `/var/log/pm2`.
