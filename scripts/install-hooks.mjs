// Runs as the `prepare` script, so after every `yarn install` and in a fresh clone:
// points git at the `.githooks` folder of this app.
//
// It never fails the install. It says on stderr, in one line, when the hooks are
// not active and why, except where there is nothing to say: no git repository at
// all (a Docker or Vercel build), or the hooks are already active.
//
// It sets the hooks path only when this folder is the top of its own git
// repository. In the factory's workspace the template is a folder inside the
// factory's repository, and installing there must not change that repository's
// git settings.
import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HOOKS_DIR = '.githooks';
const appDir = realpathSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'));

const git = (args) =>
  execFileSync('git', args, { cwd: appDir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

const say = (message) => console.error(`install-hooks: ${message}`);

/** The folder at the top of the repository this app is in, or undefined when it is in none. */
const findTop = () => {
  try {
    return realpathSync(git(['rev-parse', '--show-toplevel']).trim());
  } catch {
    return undefined;
  }
};

/** What `core.hooksPath` is set to, or undefined when it is not set (git exits 1 then). */
const readHooksPath = () => {
  try {
    return git(['config', '--get', 'core.hooksPath']).trim();
  } catch {
    return undefined;
  }
};

const top = findTop();
if (top !== undefined) {
  if (top !== appDir) {
    say(
      `${appDir} is inside the git repository at ${top}, so the hooks are not active. The app must be the top of its own repository.`
    );
  } else {
    const current = readHooksPath();
    if (current !== undefined && current !== HOOKS_DIR) {
      say(
        `core.hooksPath is already set to "${current}"; left alone, so the hooks in ${HOOKS_DIR} are not active.`
      );
    } else if (current === undefined) {
      try {
        git(['config', 'core.hooksPath', HOOKS_DIR]);
      } catch (error) {
        const reason = String(error.stderr || error.message).trim();
        say(
          `git config core.hooksPath ${HOOKS_DIR} failed, so the hooks are not active: ${reason}`
        );
      }
    }
  }
}
