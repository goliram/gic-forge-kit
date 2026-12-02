# @gic-forge-kit/create-app

Creates a new app from the GIC Forge Kit starter in one command.

```bash
npm create @gic-forge-kit/app@latest trade-portal
cd trade-portal && npm start
```

Without options it asks for the title, description, Angular prefix, server port and so on. Answer up front to skip the questions:

```bash
npm create @gic-forge-kit/app@latest trade-portal -- --title "Trade Portal" --description "Bookings for the trading desk" --port 9090 --install --yes
```

## What it does

1. Downloads the starter (`git clone --depth 1` of the release branch or tag), without its git history.
2. Runs the starter's own `scripts/init.mjs` in the new folder – the same script as `npm run init` – so the questions and file changes are identical. The folder name is the default `--name`.
3. Starts a fresh git history with one commit, when git has an identity (`git config user.email`). Skip it with `--no-git`.

## Options

| Option | Default | |
|---|---|---|
| `<folder>` | required | New, empty project folder |
| `--template <url\|path>` | the starter repo | Git URL, or a local folder (copied without `node_modules`, `dist`, `.git`) |
| `--ref <branch\|tag>` | `main` | Template version to clone |
| `--no-git` | | Don't create a git repository |

All other options go to the starter's init script: `--name`, `--title`, `--description`, `--prefix`, `--author`, `--port`, `--base-path`, `--instances`, `--repo`, `--install`, `--yes`, `--dry-run`. `GFK_TEMPLATE` and `GFK_TEMPLATE_REF` set the template defaults from the environment.

Needs Node 22.22.3+ or 24.15+ and git. No other dependencies.
