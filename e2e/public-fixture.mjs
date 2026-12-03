// A file in a subfolder of `public/`, for the browser test that checks such a file is served as
// it is. The template has no `public/` folder, so the test brings one: `node e2e/public-fixture.mjs
// create` runs before the build (playwright.config.ts), `remove` after the run (global-teardown).
// The file is listed in .gitignore, so one left behind by a crash is never committed.
import { mkdirSync, rmSync, writeFileSync, existsSync, readdirSync, rmdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import process from 'node:process';

export const FIXTURE_URL_PATH = '/images/e2e-probe.txt';
export const FIXTURE_TEXT = 'public file from the browser test';

const fixture = join(process.cwd(), 'public', FIXTURE_URL_PATH);

export const createFixture = () => {
  mkdirSync(dirname(fixture), { recursive: true });
  writeFileSync(fixture, FIXTURE_TEXT);
};

export const removeFixture = () => {
  rmSync(fixture, { force: true });
  // Remove the folders only when the test made them and nothing else is in them.
  for (const folder of [dirname(fixture), join(process.cwd(), 'public')]) {
    if (existsSync(folder) && readdirSync(folder).length === 0) rmdirSync(folder);
  }
};

const [, script, action] = process.argv;
if (script?.endsWith('public-fixture.mjs')) {
  if (action === 'create') createFixture();
  else if (action === 'remove') removeFixture();
  else throw new Error('usage: node e2e/public-fixture.mjs create|remove');
}
