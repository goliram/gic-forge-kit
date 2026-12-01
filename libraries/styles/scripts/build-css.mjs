#!/usr/bin/env node
// Compiles the SCSS sources into the published CSS files.
import { compile, compileString as sassCompileString } from 'sass';
import { mkdirSync, readFileSync, writeFileSync, copyFileSync, readdirSync } from 'node:fs';
import { dirname, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = (p) => resolve(root, 'src', p);
const dist = (p) => resolve(root, 'dist', p);
const write = (p, s) => {
  mkdirSync(dirname(dist(p)), { recursive: true });
  writeFileSync(dist(p), s);
};
const banner = (name) => `/*! @gic-forge-kit/styles – ${name} – generated, do not edit */\n`;
const build = (file, style = 'expanded') =>
  compile(src(file), { style, loadPaths: [resolve(root, 'src')], silenceDeprecations: [] }).css;
const minifyTokens = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '').replace(/\s*([{}:;,])\s*/g, '$1');

const tokens = readFileSync(dist('css/tokens.css'), 'utf8');
const layers = '@layer gfk.reset, gfk.tokens, gfk.base, gfk.components, gfk.utilities;\n';

write('css/gfk.css', banner('full bundle') + layers + tokens + build('gfk.scss').replace(layers.trim(), ''));
write('css/gfk.min.css', banner('full bundle') + minifyTokens(layers + tokens) + build('gfk.scss', 'compressed').replace(/@layer gfk\.reset,[^;]+;/, ''));

// Partial bundles for teams that want to pick pieces.
const partial = (name, uses) => {
  const entry = `@use 'layers';\n${uses.map((u) => `@use '${u}';`).join('\n')}\n`;
  const css = compileString(entry);
  write(`css/${name}.css`, banner(name) + css);
};
const compileString = (s) => sassCompileString(s, { loadPaths: [resolve(root, 'src')] }).css;

partial('base', ['base/reset', 'base/base']);
partial('utilities', ['utilities']);
for (const f of readdirSync(src('components'))) {
  const name = basename(f, '.scss').replace(/^_/, '');
  partial(`components/${name}`, [`components/${name}`]);
}

mkdirSync(dist('fonts'), { recursive: true });
for (const f of readdirSync(resolve(root, 'fonts'))) copyFileSync(resolve(root, 'fonts', f), dist(`fonts/${f}`));

console.log('✔ css built: gfk.css, gfk.min.css, base.css, utilities.css, components/*.css, fonts/*.css');
