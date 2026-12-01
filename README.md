# Stop Corruption

A Next.js starter: pages built from a design system, two languages, a list with
filters, a server action, and the checks that keep it that way. Made with
`yarn create-app` from the factory repo; the heading above is replaced with the
app's name.

An agent working here reads [`AGENTS.md`](./AGENTS.md) first.

## What it is made of

| Part               | What                                                                                                                                                 |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework          | Next.js 16 (App Router), React 19, TypeScript 6 (strict), Node 24, yarn 1                                                                            |
| Design system      | `@nativefirst/ui`: every page is one of its templates with content in it                                                                             |
| Rules              | `@nativefirst/eslint-config`: lint, Prettier, the TypeScript base, and the layer rules run by `yarn arch`                                            |
| Languages          | English and Latvian: a `[locale]` route segment, a dictionary file per language read in server components, `src/proxy.ts` picks one from the browser |
| Validation         | zod, for the environment (`src/lib/env.ts`), the list's search parameters and the form's server action                                               |
| Tests              | Vitest for logic (`name.test.ts` beside its file), Playwright for the browser (`e2e/`)                                                               |
| Gates              | git hooks in `.githooks/`, and a pull-request workflow in `.github/workflows/ci.yml`                                                                 |
| Agent instructions | `AGENTS.md` (what a coding agent must know), `CLAUDE.md` (imports it), `.claude/settings.json` (lets an agent run the check commands unprompted)     |

The two `@nativefirst/*` packages are in `vendor/` as tarballs, committed, so
the app installs and builds with no access to the factory repo.

## Commands

```bash
yarn dev              # http://localhost:3000
yarn verify           # lint, typecheck, arch, test, build:check: in that order, stops at the first failure
yarn lint             # ESLint, --max-warnings 0
yarn typecheck        # next typegen, then tsc (generated route types do not exist in a fresh clone until this runs)
yarn arch             # import cycles and layers (dependency-cruiser)
yarn test             # Vitest, once; yarn test:watch to watch
yarn build:check      # next build, with a placeholder SITE_URL when the shell has none
yarn format           # Prettier (yarn format:check only checks)
yarn e2e:install      # once per machine: the browser the end-to-end tests use
yarn e2e              # builds, serves the production build and tests it in Chromium
```

`yarn e2e` serves on port 3100; `E2E_PORT=3230 yarn e2e` changes it. It is a
shell variable: Playwright does not read `.env` files.

### `SITE_URL` and the build

A production build needs `SITE_URL` (`src/lib/env.ts`: the address the site is
served from, for canonical links and the sitemap). Without it `next build`
fails and names the variable. A wrong value stops `next start` too: the server
prints the error and exits with code 1.

- **A new app** has it in `.env.local`, copied from `.env.example` by
  `create-app`. `.env.local` is not committed.
- **`yarn verify` and the pre-push hook** run the build as `yarn build:check`,
  which sets `SITE_URL=https://example.com` when the shell has no `SITE_URL`.
  A fresh clone with no `.env.local` therefore verifies. The value only has to
  let the build pass: it is a placeholder, and a deployment sets the real one.
  A `SITE_URL` in the shell is used as it is; one in `.env.local` is not read
  by `build:check`, because the placeholder is already in the shell.
- **The workflow** sets `SITE_URL` in `env`, the same placeholder.
- **On Vercel**, when `SITE_URL` is not set, `https://` plus
  `VERCEL_PROJECT_PRODUCTION_URL` is used.

## The hooks

Plain `core.hooksPath`, not Husky: the hooks are two shell files in `.githooks/`
that you read in a minute, there is no tool between git and them, and nothing
is installed into `.git`. `yarn install` runs `scripts/install-hooks.mjs`
(the `prepare` script), which sets `core.hooksPath` to `.githooks` only when
this folder is the top of its own git repository, so a fresh clone gets the
hooks and installing inside a bigger repository (the factory's workspace) changes
no git setting there. `yarn create-app` does the same after `git init`, before
any install. The script never fails an install; it prints one line on stderr when
the hooks are not active and why (the app is inside a larger repository, `git
config` failed, or `core.hooksPath` is already set to something else, which it
leaves alone). It prints nothing when there is no repository at all (a Docker or
Vercel build) or the hooks are already active.

**pre-commit** scans the staged changes with gitleaks (its default rules,
extended by `.gitleaks.toml`), then runs lint-staged: Prettier on staged files and
ESLint with `--max-warnings 0` on staged code. **gitleaks must be installed**
(`brew install gitleaks`): without it the commit is refused with that message,
never let through. A secret found is not committed; remove it and rotate it.

**pre-push** scans the commits being pushed (for each pushed ref, from the
remote's commit to the local one; for a new branch, everything no remote has) with
the same gitleaks setup, then runs `arch`, `lint`, `typecheck`, `test`,
`build:check`. It is the second look for a commit made with `--no-verify`, or on a
clone that never ran `yarn install`. Without gitleaks the push is refused.

- **Fast lane**: `PUSH=fast git push` scans, then runs `arch` and `typecheck`
  only, for a push you want out now (a work-in-progress branch). It is ignored for
  a push to `main` or `master`, which always gets every check; the hook says so
  when it happens. An app whose default branch has another name adds it to
  `DEFAULT_BRANCHES` in `.githooks/pre-push`.
- A pushed branch or tag (annotated tags and `--tags` included) must be the
  checked-out commit or one below it; anything else is refused with the ref's
  name, because the checks run on the files on disk.
- Uncommitted changes to tracked files: a push to `main` or `master` is refused
  (commit them, or push from a clean checkout of the commit, a `git worktree` is the
  usual way). Any other push, the fast lane too, prints a warning and goes on: the
  checks run on the files on disk, which then differ from what is pushed, and the
  hook says in how many tracked files (it lists up to five). The warning is printed
  before the checks and again after the last, so it is the last thing on the screen.
  The pull-request workflow checks the pushed commit itself. A person or an agent
  that sees the warning treats the local result as unconfirmed until `yarn verify`
  has passed on a clean checkout of the commit, or the workflow has passed.
- A deletion (`git push origin :branch`) runs nothing.
- The checks look at tracked files only. An untracked file the code imports makes
  the local checks pass on code the push does not hold; the workflow catches it.

The scans ignore `gitleaks:allow` comments, take `.gitleaks.toml` whatever
`GITLEAKS_CONFIG` says, and refuse to run while a `.gitleaksignore` file exists
(gitleaks reads that file whatever flag it is given, and lets through every finding
listed in it). A false positive is silenced in
`.gitleaks.toml`, by the owner.

**What each gate scans for secrets**: pre-commit, the staged changes; pre-push, the
commits being pushed; the workflow, the commits a pull request or a push to `main`
adds. None scans the working tree or the whole history. GitHub's own secret
scanning and push protection exist for a public repository; they are the owner's to
switch on in the repository's settings, and nothing here turns them on.

`git commit --no-verify` and `git push --no-verify` skip the hooks: they are the
gate on your machine, not a lock. The workflow (`.github/workflows/ci.yml`) runs
the secret scan and `yarn verify` on pull requests and on pushes to `main`, which
is the second look and cannot be skipped by a client flag. **The secret-scan step
of the workflow was written without being run**; the first pull request shows
whether it works.

The scripts are POSIX shell and the app is developed on macOS or Linux. The hooks
need the app to be at the top of its own git repository.

A git client with its own, shorter `PATH` (a GUI) runs the hooks with that
`PATH`. The hooks need `git`, `node`, `yarn` and `gitleaks` on it; when `gitleaks`
is missing the refusal prints the `PATH` it saw.

## Updating the two vendored packages

From the factory repo, not from here:

```bash
yarn vendor ../path/to/this-app            # the released versions
yarn vendor ../path/to/this-app --dev      # a unique development version, to try a change
```

Then `yarn install` in the app. Yarn 1 reuses a cached copy of a `file:` tarball
whose version did not change: bump the package's version in the factory before
a release, or use `--dev`. Commit `vendor/`, `package.json` and `yarn.lock`
together.

## What the starter leaves out, and why

- **No database and no scheduled job.** Both are built in a real app first and
  lifted back once they have run for real; designing them now would design them
  before anything used them. The items are a constant in `src/services/items.ts`
  and the server action's service returns what it is given. The rules are ready
  for a database (`src/lib/db`, `import 'server-only'`).
- **No accounts, no sessions, no analytics, no email.** Each is a product
  decision.
- **No component of its own.** If a piece would be useful in every app, it
  belongs in `@nativefirst/ui`; a fault found in the package is reported, not
  patched here.
- **No working list with JavaScript off.** The items page streams behind
  `loading.tsx`, so with scripts disabled it shows its loading skeleton and no
  rows. The filter is still a plain `GET` form and the links are plain links.

### Known limits

- `/xx`, a first segment that is not a language, is redirected by the proxy to
  `/<negotiated language>/xx`, which is a 404 in that language. `/xx` (a bad
  language) cannot be told from `/items` (a missing language).
- Before the page has loaded its scripts, the filter form is a plain `GET` and
  sends its empty fields (`?q=&category=...`).
- After choosing a language from the menu with the keyboard, focus is on the
  page body: it is lost in the navigation.

## Licence

The code of this app is under the MIT licence: see [`LICENSE`](./LICENSE).

The two packages in `vendor/` (`@nativefirst/ui` and
`@nativefirst/eslint-config`) are the author's own work, included so that the
app builds without access to another repository. They are not covered by the
MIT licence of this repository.
