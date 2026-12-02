// Runs create-app against a stand-in template (test/fixture) whose init.mjs records its arguments.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const cli = resolve(import.meta.dirname, '../index.mjs');
const fixture = resolve(import.meta.dirname, 'fixture');

const setup = () => {
  const work = mkdtempSync(join(tmpdir(), 'gfk-create-'));
  const template = join(work, 'template');
  cpSync(fixture, template, { recursive: true });
  for (const d of ['node_modules/x', 'dist', '.git']) mkdirSync(join(template, d), { recursive: true });
  writeFileSync(join(template, 'node_modules/x/a.js'), '');
  writeFileSync(join(template, '.git/HEAD'), '');
  return { work, template };
};
const run = (cwd, ...a) => spawnSync(process.execPath, [cli, ...a], { cwd, encoding: 'utf8', env: { ...process.env, GFK_TEMPLATE: '' } });
const call = (dir) => JSON.parse(readFileSync(join(dir, 'init-call.json'), 'utf8'));

test('copies a local template without build output and runs its init in the new folder', () => {
  const { work, template } = setup();
  const r = run(work, 'trade-portal', '--template', template, '--title', 'Trade Portal', '--yes', '--no-git');
  assert.equal(r.status, 0, r.stderr);
  const dir = join(work, 'trade-portal');
  for (const d of ['node_modules', 'dist', '.git']) assert.equal(existsSync(join(dir, d)), false, d);
  const c = call(dir);
  assert.equal(realpathSync(c.root), realpathSync(dir));
  assert.deepEqual(c.args, ['--title', 'Trade Portal', '--yes', '--name', 'trade-portal']);
});

test('an explicit --name wins over the folder name', () => {
  const { work, template } = setup();
  const r = run(work, 'app-folder', '--template', template, '--name', 'trade-portal', '--no-git');
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(call(join(work, 'app-folder')).args, ['--name', 'trade-portal']);
});

test('refuses a non-empty folder and a template without init.mjs', () => {
  const { work, template } = setup();
  mkdirSync(join(work, 'taken'));
  writeFileSync(join(work, 'taken/file'), '');
  let r = run(work, 'taken', '--template', template);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /not empty/);

  const empty = join(work, 'not-a-starter');
  mkdirSync(empty);
  r = run(work, 'new-app', '--template', empty);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /not a GIC Forge Kit starter/);
  assert.equal(existsSync(join(work, 'new-app')), false);
});

test('needs a folder and reports a failing init', () => {
  const { work, template } = setup();
  let r = run(work);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /Give the project folder/);
  r = run(work, 'broken', '--template', template, '--fail', '--no-git');
  assert.equal(r.status, 1);
  assert.match(r.stderr, /Initialisation failed/);
});

test('prints help', () => {
  const r = run(tmpdir(), '--help');
  assert.equal(r.status, 0);
  assert.match(r.stdout, /npm create @gic-forge-kit\/app <folder>/);
});
