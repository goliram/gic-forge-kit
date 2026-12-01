# 07 – Storybook & Pattern documentation

`apps/docs` is a Storybook 10 (`@storybook/angular`) project and the single documentation site for all three packages.

## Sidebar structure

```
Getting started
  ├─ Introduction
  ├─ Installation (Nexus .npmrc, packages, angular.json styles)
  ├─ Theming & dark mode
  ├─ Using styles without Angular
  └─ Changelog                        ← generated from Rush CHANGELOG.md files
Foundations
  ├─ Colors (live swatches from tokens.json, contrast badges)
  ├─ Typography (Noto Sans, type scale, 14px base)
  ├─ Spacing, Radius, Shadows, Z-index, Motion
  ├─ Icons
  └─ Accessibility principles
Components
  ├─ Actions / Button, Icon button, …
  ├─ Forms / …
  ├─ Overlays / …
  ├─ Feedback / …
  ├─ Navigation / …
  └─ Data display / …
Patterns
  ├─ Forms / Login, Registration with validation, Multi-step form (stepper)
  ├─ Feedback / Confirm destructive action, Toast after save, Inline vs page errors
  ├─ Data / Filterable data table (search + select filters + table + pagination + empty state)
  ├─ Layout / App shell (top bar + side nav + breadcrumb + content), Settings page, Dashboard cards
  └─ Navigation / Master-detail with drawer
Utilities (js-utils)
  └─ one MDX page per module, generated from TSDoc examples
```

## Setup
- `apps/docs/.storybook/main.ts`: stories globs `../../../libraries/ngx/src/**/*.stories.ts`, `../src/**/*.mdx`, `../src/**/*.stories.ts`.
- Addons: `@storybook/addon-docs`, `@storybook/addon-a11y`, `@storybook/addon-vitest` (interaction tests in CI), `@storybook/addon-themes` (toolbar switch for `data-gfk-theme` and `data-gfk-density`).
- `preview.ts` loads `@gic-forge-kit/styles/fonts.css` and `gfk.css`, sets `provideGfk()` via `applicationConfig` decorator.
- Builds against **workspace sources**, so docs always show the code in the PR.

## Component doc template (MDX)

Each component has `Button.mdx` with fixed sections:
1. **Overview** – one paragraph + primary story
2. **When to use / When not to use**
3. **Anatomy** – labelled diagram
4. **Variants, intents, sizes, states** – stories
5. **Usage guidelines** – do / don't pairs
6. **Accessibility** – keyboard table, ARIA, APG link
7. **API** – `<ArgTypes />` generated from Compodoc/signal inputs
8. **CSS-only usage** – the same component in plain HTML with `gfk-` classes

## Pattern doc template

Patterns are compositions; they show *how components work together* and encode UX decisions.

```
apps/docs/src/patterns/forms/login/
├── login.pattern.mdx            # the doc
├── login.pattern.stories.ts     # live examples
└── login-pattern.ts             # demo standalone component (realistic, not production)
```

Sections:
1. **Problem** – what user need this solves
2. **Live example** – full-width story, light/dark
3. **Components used** – linked list (Form field, Input, Checkbox, Button, Alert)
4. **Behaviour** – validation timing (on blur, then on change), loading state, error placement, focus management (focus first invalid field on submit, return focus after dialog close)
5. **Variations** – e.g. with SSO button, with remember-me
6. **Accessibility** – the end-to-end keyboard/screen-reader flow
7. **Code** – copyable source (`parameters.docs.source`)
8. **Do / Don't**

Each pattern story has a **play function** that drives the full flow (fill → submit → assert error/success), so patterns are also integration tests of the components.

## Publishing
- CI builds `storybook-static/` on `main` and deploys to the internal static host (Q5).
- PR builds attach the static build as an artifact for review.
