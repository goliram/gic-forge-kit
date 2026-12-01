# ADR-0002: Component CSS lives in @gic-forge-kit/styles

- Status: Proposed
- Date: 2026-12-01

## Decision
All visual CSS for components is written once in `@gic-forge-kit/styles` using `gfk-` BEM-style classes. Angular components apply classes via host bindings with `ViewEncapsulation.None`.

## Why
Single source of truth, usable without Angular, smaller Angular bundles, easier theming (only CSS custom properties change).

## Consequences
- Class names are public API and follow semver.
- Global CSS must be layered (`@layer`) and prefixed to avoid collisions in consumer apps.
