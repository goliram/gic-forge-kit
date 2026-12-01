# ADR-0006: Material Symbols SVG as default icon set, pluggable registry

- Status: Accepted (2026-12-01)

Default icons are Google Material Symbols SVGs (`@material-symbols/svg-400`, Apache-2.0). `GfkIconRegistry` accepts any number of namespaced icon sets (Clarity via an adapter entry point, app SVG folders, inline literals). Components use internal aliases so the visual set can be swapped without code changes. All SVG is sanitised before insertion.
