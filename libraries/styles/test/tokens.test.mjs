import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { contrast, hexToOklch, oklchToHex, mix } from '../scripts/color.mjs';

const tokens = JSON.parse(readFileSync(new URL('../dist/tokens/tokens.json', import.meta.url), 'utf8'));
const config = JSON.parse(readFileSync(new URL('../gfk.config.json', import.meta.url), 'utf8'));

test('OKLCH round-trip keeps colours', () => {
  for (const hex of ['#0066CC', '#CC0000', '#1D1D1F', '#F5F5F7']) {
    assert.equal(oklchToHex(hexToOklch(hex)), hex);
  }
});

test('mix returns the end points', () => {
  assert.equal(mix('#0066CC', '#FFFFFF', 1), '#0066CC');
  assert.equal(mix('#0066CC', '#FFFFFF', 0), '#FFFFFF');
});

test('brand colours come straight from the config', () => {
  assert.equal(tokens.statics['brand-red'], config.brand.red.toUpperCase());
  assert.equal(tokens.palettes.red['600'], config.brand.red.toUpperCase());
});

test('primary is blue and accent is brand red in light theme', () => {
  const v = tokens.themes.light.vars;
  assert.equal(v['color-primary'], '#097BB8');
  assert.equal(v['color-accent'], config.brand.red.toUpperCase());
});

test('links use the link colour, not primary', () => {
  assert.equal(tokens.themes.light.vars['color-link'], '#3B3B97');
  assert.equal(tokens.themes.dark.vars['color-link'], '#7982E5');
});

test('base font size is 14px expressed in rem', () => {
  assert.equal(tokens.statics['font-size-base'], '0.875rem');
});

test('every theme meets AA for text and solid fills', () => {
  for (const [name, theme] of Object.entries(tokens.themes)) {
    const v = theme.vars;
    for (const bg of ['color-bg', 'color-surface']) {
      assert.ok(contrast(v['color-text'], v[bg]) >= 4.5, `${name} text on ${bg}`);
    }
    for (const intent of ['primary', 'secondary', 'success', 'warning', 'danger', 'info', 'neutral']) {
      assert.ok(contrast(v[`color-on-${intent}`], v[`color-${intent}`]) >= 4.5, `${name} on-${intent}`);
      assert.ok(contrast(v[`color-${intent}-text`], v['color-surface']) >= 4.5, `${name} ${intent}-text`);
    }
  }
});

test('the generated CSS contains both themes and the compact density', () => {
  const css = readFileSync(new URL('../dist/css/tokens.css', import.meta.url), 'utf8');
  assert.match(css, /\[data-gfk-theme="dark"\]/);
  assert.match(css, /\[data-gfk-density="compact"\]/);
  assert.match(css, /@layer gfk\.tokens/);
});
