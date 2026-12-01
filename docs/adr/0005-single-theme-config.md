# ADR-0005: One config file drives all tokens

- Status: Accepted (2026-12-01)

`libraries/styles/gfk.config.json` (+ JSON schema) is the single source for brand colours, palettes (seed → generated OKLCH scales), theme mappings, typography, shape, density and motion. `tools/build-tokens.mjs` expands it into DTCG tokens; Style Dictionary emits CSS/SCSS/TS/JSON. Generated token files are build output, not edited by hand. Contrast checks run on the generated values and fail the build. Changing the brand = edit one file, rebuild, release.
