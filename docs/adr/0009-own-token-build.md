# ADR-0009: Own token build script instead of Style Dictionary

- Status: Accepted (2026-12-01)

The token pipeline needs: reference resolution (`{blue.600}`), OKLCH palette generation from one seed, derived intent states, a WCAG contrast gate, and CSS/SCSS/TS/JSON output. That is ~300 lines of Node with no dependencies (`libraries/styles/scripts/build-tokens.mjs` + `color.mjs`), fully covered by `node:test`.

Style Dictionary would add a dependency tree (Nexus IQ / Xray reviews) and still need custom transforms for OKLCH and the contrast gate. If a Figma/Tokens Studio sync is needed later, `dist/tokens/tokens.json` is already a resolved token file that Style Dictionary can consume.
