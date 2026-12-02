# 06 – @gic-forge-kit/ngx

Angular 22 component library. Standalone components, signals, OnPush, zoneless-ready, SSR-safe.

## Workspace

`libraries/ngx` is a small Angular CLI workspace (library only) so we get the official builders:

```
libraries/ngx/
├── angular.json            # project "ngx": build (@angular/build:library), test (@angular/build:unit-test, Vitest, 85% line threshold)
├── package.json            # name, peerDependencies, and "exports": one entry per entry point → its public-api.ts
├── src/
│   ├── public-api.ts       # core: provideGfk, GfkThemeService, icons, shared types
│   └── lib/                # providers, theme, config, icon registry, shared types
├── button/                 # secondary entry point → @gic-forge-kit/ngx/button
│   ├── public-api.ts
│   ├── button.ts
│   └── button.spec.ts      # behaviour + axe check; stories live in the gic-forge-kit-docs repo
├── form-field/ …
├── test/axe.ts             # expectNoAxeViolations() helper for specs (not published)
└── tsconfig.lib.json / tsconfig.lint.json / tsconfig.spec.json
```

`package.json`:
```jsonc
{
  "name": "@gic-forge-kit/ngx",
  "peerDependencies": {
    "@angular/core": "^22.0.0",
    "@angular/common": "^22.0.0",
    "@angular/forms": "^22.0.0",
    "@angular/cdk": "^22.0.0",
    "@angular/aria": "^22.0.0",
    "@cds/core": "^6.0.0",              // optional (peerDependenciesMeta), only for the Clarity icon adapter
    "@gic-forge-kit/styles": "workspace:^",
    "@gic-forge-kit/js-utils": "workspace:^"
  },
  "sideEffects": false
}
```

## Component standards

```ts
@Component({
  selector: 'button[gfkButton], a[gfkButton]',
  template: `
    @if (loading()) { <gfk-spinner class="gfk-btn__spinner" size="sm" aria-hidden="true" /> }
    <ng-content select="[gfkIconStart]" />
    <span class="gfk-btn__label"><ng-content /></span>
    <ng-content select="[gfkIconEnd]" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'gfk-btn',
    '[class]': 'hostClasses()',
    '[attr.aria-busy]': 'loading() || null',
    '[attr.aria-disabled]': 'disabled() || null',
    '(click)': 'onClick($event)',
  },
  imports: [GfkSpinner],
})
export class GfkButton {
  readonly variant = input<GfkButtonVariant>('solid');
  readonly intent  = input<GfkIntent>('primary');
  readonly size    = input<GfkSize>('md');
  readonly loading = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  protected readonly hostClasses = computed(() =>
    `gfk-btn--${this.variant()} gfk-btn--${this.intent()} gfk-btn--${this.size()}`);
  …
}
```

Rules:
1. **Standalone only**, no NgModules. Export a convenience array where useful: `export const GFK_FORM_FIELD = [GfkFormField, GfkLabel, GfkHint, GfkError] as const;`
2. **Signal APIs**: `input()`, `input.required()`, `output()`, `model()` for two-way, `computed()`, `effect()` only for DOM side effects.
3. `ChangeDetectionStrategy.OnPush`, `ViewEncapsulation.None`, styles come from `@gic-forge-kit/styles` (ADR-0002).
4. **Prefer attribute selectors on native elements** (`button[gfkButton]`, `input[gfkInput]`, `a[gfkLink]`) so native semantics, forms and keyboard behaviour come free.
5. Form controls implement `ControlValueAccessor` **and** work with Angular signal forms (`[field]`/`FormValueControl` API) once stable in 22.x; test both.
6. Shared types: `GfkIntent`, `GfkSize`, `GfkVariant` in `core`, same values as the CSS modifiers.
7. Global config via `provideGfk({ theme, density, locale, icons })` and per-component defaults via injection tokens (`provideGfkButtonDefaults({ size: 'sm' })`).
8. No `document`/`window` access outside `afterNextRender`/`isPlatformBrowser`; use `js-utils` helpers.
9. Public API = what `public-api.ts` exports. Anything else is internal and prefixed with `ɵ` or kept unexported.
10. Selectors and class names `gfk-…`; component classes `Gfk…` (no `Component` suffix, matching Angular's current style guide).

## Accessibility
- Follow the WAI-ARIA Authoring Practices pattern for each widget; link it in the component's MDX.
- Use `@angular/aria` (headless Listbox, Combobox, Menu, Tabs, Accordion, Tree, Grid, Toolbar) and `@angular/cdk` (Overlay, A11y: FocusTrap, LiveAnnouncer, FocusMonitor) as behaviour engines (approved, ADR-0004). We style and wrap them; consumers never import them directly.
- Every interactive story has a Storybook **play function** test for keyboard flows.

## Component backlog

**Wave A – Actions & display (Phase 4)**
Button, Icon button, Button group, Button toggle, Link, Icon (+ registry & set adapters, doc 11), Theme toggle (light/dark), Spinner, Badge, Tag/Chip (removable), Avatar (+ group), Divider, Card, Typography directives (`gfkHeading`, `gfkText`), Visually hidden.

**Wave B – Forms (Phase 5)**
Form field (label, hint, error, prefix/suffix), Input, Textarea (auto-resize), Checkbox (+ indeterminate), Checkbox group, Radio group, Switch, Select (single/multi, listbox-based), Combobox/Autocomplete, Number input, Date picker (+ range – largest item, may slip to 1.1), Slider, File upload (dropzone), Search field.

**Wave C – Overlays & feedback (Phase 5)**
Tooltip, Popover, Menu/Dropdown menu, Dialog (service + template API), Confirm dialog helper, Drawer/Side sheet, Toast (service), Alert/Inline message, Banner, Progress bar, Progress circle, Skeleton, Empty state.

**Wave D – Navigation & data (Phase 6)**
Tabs, Accordion, Breadcrumb, Pagination, Stepper, Side nav, Top app bar/Toolbar (translucent), App shell layout, Table (sort, selection, sticky header, empty/loading states), List, Tree (1.1).

## Testing
- Unit: Angular CLI `unit-test` builder with **Vitest** (Angular's default in 22), `TestBed` + component harness pattern; `@testing-library/angular` allowed for user-centric tests.
- Interaction & a11y: Storybook play functions + `@storybook/addon-a11y`, run in CI with the Storybook test runner (Vitest addon).
- Coverage → `lcov` → SonarQube. Gate: ≥ 85% on new code.
