# ADR-0010: Intent colours come from the GIC app palette

- Status: Accepted (2026-12-02)
- Amends: D3 in doc 00 (primary was `#0066CC`)

## Context
Existing GIC apps use a palette with bright fills: primary `#00AAFF`, success `#48C78E`, danger `#EE5353`, warning `#FFB70F`, info `#0DCAF2`, link `#3B3B97`. With white text most of these fail WCAG AA (primary 2.6, success 2.1, info 2.0, warning 1.8, danger 3.5), and our token build rejects anything below 4.5.

## Decision
Keep the GIC hues so new apps look familiar, and make every pair pass AA:

| Intent | Light (fill + text) | Dark |
|---|---|---|
| primary | `#097BB8` + white | `#00AAFF` |
| success | `#0A8558` + white | `#48C78E` |
| danger | `#D53A3E` + white | `#EE5353` |
| warning | `#FFB70F` + `#090A0C` | `#FFB70F` |
| info | `#0D7F98` + white | `#0DCAF2` |
| link (`surface.link`) | `#3B3B97` | `#7982E5` |

- Light shades keep the GIC hue and chroma and only lower OKLCH lightness until white text reaches 4.5:1. They are the palette seeds (`blue`, `green`, `crimson`, `teal`; `amber` seed is `#996D11` so its scale stays usable).
- Warning keeps the GIC yellow with dark text; the white-text version turns brown.
- Dark theme uses the GIC colours as-is; they already pass on the dark surfaces.
- Links get their own token, `--gfk-color-link`, instead of primary.
- Not adopted: GIC `Select` `#D35400` (purpose unclear, close to warning), and Text/Light/Dark/Black/White (our neutrals are within a shade of them).

## Consequences
- Primary moves from `#0066CC` to `#097BB8`. Apps restyle automatically on the next styles release; anything that hard-coded `#0066CC` (favicons, Storybook chrome) needs updating.
- Brand red `#CC0000` stays the `accent`; the new danger red is further from it than the old crimson.
