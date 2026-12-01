# 10 – Conventions

## Naming
| Thing | Pattern | Example |
|---|---|---|
| npm packages | `@gic-forge-kit/<name>` | `@gic-forge-kit/ngx` |
| CSS custom properties | `--gfk-<category>-<name>[-<variant>]` | `--gfk-color-primary-hover` |
| CSS classes | `gfk-<block>[__element][--modifier]` | `gfk-btn__icon`, `gfk-btn--lg` |
| Angular selectors | `gfk-<name>` / `[gfk<Name>]` | `gfk-dialog`, `button[gfkButton]` |
| Angular classes | `Gfk<Name>` | `GfkButton`, `GfkThemeService` |
| Files | kebab-case, no `.component` suffix | `form-field.ts`, `form-field.spec.ts` |
| Secondary entry points | `@gic-forge-kit/ngx/<component>` | `@gic-forge-kit/ngx/form-field` |

## Git
- Trunk-based: short-lived branches from `main`, PR + 1 review, squash merge.
- Branch names: `feat/button-loading`, `fix/select-keyboard`, `docs/patterns-login`.
- Conventional Commits (`feat(ngx): add loading state to button`) enforced by a `commit-msg` hook in `common/git-hooks`.
- `rush change` file required for published packages (verified in CI).

## Code style
- Prettier (via Rush autoinstaller, runs on pre-commit for staged files).
- ESLint flat config from `tools/eslint-config` incl. `angular-eslint` (template a11y rules on).
- Stylelint from `tools/stylelint-config`.
- TypeScript `strict` everywhere.

## Accessibility checklist (every PR touching UI)
- [ ] Works with keyboard only; focus visible; no focus traps except modals
- [ ] Names: every control has an accessible name
- [ ] Roles/states follow WAI-ARIA APG
- [ ] Color is not the only signal (errors have icon + text)
- [ ] Contrast AA in light and dark
- [ ] Respects `prefers-reduced-motion`
- [ ] axe: zero violations in Storybook
- [ ] Tested once with a screen reader (NVDA or VoiceOver) for new widgets

## Working with Claude Code in VS Code
- `CLAUDE.md` at the repo root holds the hard rules; keep it short and current.
- Suggested first prompts, in order:
  1. "Scaffold Phase 0 per docs/02-monorepo-rush.md" (Rush init, tools/*, empty packages, CI skeleton)
  2. "Implement Phase 1 tokens per docs/03" (gfk.config.json + schema, build-tokens, Style Dictionary, contrast test)
  3. "Implement styles base + button CSS per docs/04 and the button standard in docs/03"
  4. "Implement js-utils modules per docs/05"
  5. "Set up libraries/ngx workspace, icon registry (docs/11) and GfkButton per docs/06"
  6. "Create the gic-forge-kit-docs repo per docs/07" (separate folder/workspace in VS Code)
  7. Continue wave by wave; then "Create gic-forge-kit-starter per docs/08 and docs/12".
