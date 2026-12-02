# 14 – Versioning, releases and support

- Status: **Proposed** (2026-12-02) – confirm with the team before 1.0. Items marked *(fill in)* are organisation decisions, like the placeholders in doc 13.

## 1. Versions

All four published packages – `@gic-forge-kit/styles`, `/js-utils`, `/ngx` and `/create-app` – share **one version** (Rush lock-step policy `forge-kit`). Apps install matching versions; the docs site and the starter are tagged with the same number.

We follow [Semantic Versioning](https://semver.org):

| Bump | When | Apps must… |
|---|---|---|
| **major** `2.0.0` | anything below under "Breaking", or a new Angular major | read the migration notes (doc 15 style), plan time |
| **minor** `1.4.0` | new components, inputs, tokens, utilities; deprecations; visual refinements | nothing; new features are opt-in |
| **patch** `1.4.2` | bug and accessibility fixes, docs, dependency updates within range | nothing |

Before 1.0 (`0.x`) a minor may break things. From `1.0.0` on, breaking changes only happen in a major.

### What counts as breaking

| Package | Breaking | Not breaking |
|---|---|---|
| styles | Renaming or removing a CSS class (`gfk-*`), custom property (`--gfk-*`), layer name, `exports` path or config key in `gfk.config.json`; changing the meaning of a token | New classes/tokens; colour, spacing or shadow **values** changing while still meeting WCAG AA; generated palette steps shifting |
| js-utils | Removing or renaming an export or subpath; changing a function's parameters or return type incompatibly | New functions, new optional parameters |
| ngx | Removing or renaming a selector, input, output, model, exported class, token or entry point; changing an input's type or default in a way that changes behaviour; raising the minimum Angular major | New components, inputs, outputs; DOM structure inside a component (apps must not style our internals – use tokens and documented classes) |
| create-app | Removing an option or changing what an existing option does | New options |

Accessibility fixes that change ARIA or markup (for example data table filter cells becoming `<td>`) are **patches** – we do not keep an inaccessible pattern for compatibility.

### Deprecation

1. Mark it: `@deprecated Use X instead. Removed in 2.0.` in the code (JSDoc / SCSS comment), and a "Deprecated" note on the docs page.
2. Keep it working for **at least one minor release**, and remove it only in the next major.
3. List every removal in that major's migration notes with the replacement.

### Supported platforms

| | Policy |
|---|---|
| Angular | One Angular major per GIC Forge Kit major (1.x → Angular 22). A new Angular major means a new kit major, released within about 6 weeks of the Angular release. |
| Node.js | The active LTS lines Angular supports (today `^22.22.3 \|\| ^24.15.0`, see `nodeSupportedVersionRange` in `rush.json`). |
| Browsers | Angular's supported browsers. |

## 2. Releasing

Mechanics are in doc 09 (Jenkins `RELEASE` stage). The rules:

- Every PR that changes a published package has a **change file** (`rush change`; CI runs `rush change --verify` on every pull request). Its comment becomes the changelog line, so write it for app developers.
- With a lock-step policy the **bump comes from `nextBump`** in `common/config/rush/version-policies.json`, not from the change files. Before releasing, the release owner checks the pending change files (`common/changes/`) and sets `nextBump` to the largest change: `patch`, `minor` or `major`.
- **1.0.0**: `rush version --bump --version-policy forge-kit --override-bump major` takes `0.x` to `1.0.0`. Then set `nextBump` back to `minor`.
- A release publishes all packages, pushes the git tag, deploys the docs to `/v<version>/` (doc 07) and tags the starter with the same version. After the release, set `DEFAULT_REF` in `tools/create-app/index.mjs` to the new starter tag so `npm create @gic-forge-kit/app@<version>` installs the matching template.
- Every merge to `main` publishes a prerelease `x.y.z-next.<build>` (dist-tag `next`) for early testing.
- Proposed cadence: **minor about every 4 weeks**, patches whenever a fix is ready, majors at most twice a year.

## 3. Support

### Which versions get fixes

| Line | Gets |
|---|---|
| Latest minor of the current major | All fixes |
| Previous major | Security and severe bug fixes for **6 months** after the new major |
| Older | Nothing – upgrade |

### Getting help and reporting problems

| | |
|---|---|
| Questions | *(fill in: Teams/Slack channel)* |
| Bugs and feature requests | *(fill in: Jira project or Bitbucket issues)* |
| Owners / reviewers | *(fill in: team)* |

A good bug report has: kit version (`npm ls @gic-forge-kit/ngx`), Angular version, browser, steps to reproduce – ideally in a fresh app from `npm create @gic-forge-kit/app` – and what you expected.

### Triage targets (proposal)

| Severity | Example | First response | Fix |
|---|---|---|---|
| Critical | Security issue, app cannot build or render, data loss | 1 working day | Patch release ASAP |
| High | Component broken for a common case, accessibility blocker | 3 working days | Next patch |
| Normal | Bug with a workaround, visual glitch | 1 week | Next minor |
| Request | New component or option | 2 weeks | Planned in the backlog (doc 06) |

### Contributing

Anyone can open a PR. It needs: the definition of done in doc 00 (tests with an axe check, ≥ 85% coverage, docs page, story), a change file, and one review from the owners. New components start as a short proposal (issue) so the API is agreed before code is written.
