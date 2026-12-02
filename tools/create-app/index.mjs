#!/usr/bin/env node
// npm create @gic-forge-kit/app <folder> -- [init options]
// Fetches the starter template and runs its own scripts/init.mjs, so questions, validation and
// file edits live in one place (the starter). Zero dependencies – Node built-ins and git only.
import { cpSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { basename, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

// Where the template lives. Change these when the starter moves (doc 13, organisation checklist).
const DEFAULT_TEMPLATE = 'https://github.com/goliram/gic-forge-kit-starter.git';
const DEFAULT_REF = 'main';

// The starter's init options, so their values are not mistaken for the folder. Keep in step with
// scripts/init.mjs in the starter; unknown options still pass through as flags without a value.
const initOptions = {
  name: { type: 'string' },
  title: { type: 'string' },
  description: { type: 'string' },
  prefix: { type: 'string' },
  author: { type: 'string' },
  port: { type: 'string' },
  'base-path': { type: 'string' },
  instances: { type: 'string' },
  repo: { type: 'string' },
  'git-init': { type: 'boolean' },
  install: { type: 'boolean' },
  yes: { type: 'boolean', short: 'y' },
  'dry-run': { type: 'boolean' },
  'keep-script': { type: 'boolean' },
};

const { values: args, positionals, tokens } = parseArgs({
  allowPositionals: true,
  strict: false,
  tokens: true,
  options: {
    ...initOptions,
    template: { type: 'string' },
    ref: { type: 'string' },
    'no-git': { type: 'boolean' },
    help: { type: 'boolean', short: 'h' },
  },
});

if (args.help) {
  console.log(`Usage: npm create @gic-forge-kit/app <folder> -- [options]

  <folder>                 new project folder; also the default --name
  --template <url|path>    git URL or local folder of the starter  (default ${DEFAULT_TEMPLATE})
  --ref <branch|tag>       template branch or tag to clone         (default ${DEFAULT_REF})
  --no-git                 do not create a fresh git repository

Everything else goes to the starter's init script, e.g.
  --title "Trade Portal" --description "…" --prefix tp --port 9090 --base-path /trade/ --install --yes
Run without options to be asked interactively.`);
  process.exit(0);
}

const fail = (msg) => {
  console.error(`✖ ${msg}`);
  process.exit(1);
};

const folder = positionals[0];
if (!folder) fail('Give the project folder: npm create @gic-forge-kit/app my-app');
if (positionals.length > 1) fail(`Unexpected argument "${positionals[1]}" – put options after the folder, e.g. --title "My App"`);
const target = resolve(folder);
if (existsSync(target) && readdirSync(target).length > 0) fail(`${target} exists and is not empty`);

// Options that belong to create-app; everything else is passed through to init.mjs unchanged.
const own = new Set(['template', 'ref', 'no-git', 'help']);
const passThrough = [];
for (const t of tokens) {
  if (t.kind === 'option' && !own.has(t.name)) passThrough.push(t.rawName, ...(t.value !== undefined ? [t.value] : []));
}
const hasFlag = (name) => tokens.some((t) => t.kind === 'option' && t.name === name);
if (!hasFlag('name')) passThrough.push('--name', basename(target));

// 1. Fetch the template
const template = args.template ?? process.env.GFK_TEMPLATE ?? DEFAULT_TEMPLATE;
const ref = args.ref ?? process.env.GFK_TEMPLATE_REF ?? DEFAULT_REF;
const git = (...a) => spawnSync('git', a, { encoding: 'utf8' });

if (existsSync(template)) {
  const src = resolve(template);
  const skip = /(^|[\\/])(node_modules|\.git|dist|release|\.angular)([\\/]|$)/;
  cpSync(src, target, { recursive: true, filter: (s) => !skip.test(s.slice(src.length)) });
  console.log(`  ✔ Copied template from ${src}`);
} else {
  if (git('--version').status !== 0) fail('git is needed to download the template (or pass --template <local folder>)');
  const clone = spawnSync('git', ['clone', '--quiet', '--depth', '1', '--branch', ref, template, target], { stdio: 'inherit' });
  if (clone.status !== 0) fail(`Could not clone ${template} (${ref})`);
  console.log(`  ✔ Downloaded template ${template} (${ref})`);
}
rmSync(join(target, '.git'), { recursive: true, force: true });

const init = join(target, 'scripts', 'init.mjs');
if (!existsSync(init)) {
  rmSync(target, { recursive: true, force: true });
  fail(`${template} (${ref}) is not a GIC Forge Kit starter: scripts/init.mjs is missing`);
}

// 2. Fresh git history, if git can commit here
if (!args['no-git'] && !hasFlag('git-init')) {
  const identity = git('config', 'user.email').stdout?.trim();
  if (identity) passThrough.push('--git-init');
  else console.log('  ! No git identity (git config user.email), skipping git init. Run git init yourself later.');
}

// 3. Run the starter's own init script in the new folder
try {
  execFileSync(process.execPath, [init, ...passThrough], { cwd: target, env: { ...process.env, GFK_INIT_ROOT: target }, stdio: 'inherit' });
} catch {
  fail(`Initialisation failed – ${target} was left as is so you can inspect it`);
}
console.log(`  cd ${folder}`);
