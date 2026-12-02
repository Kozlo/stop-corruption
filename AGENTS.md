# How to work in this app

Next.js 16 (App Router), React 19, TypeScript, the design system
`@nativefirst/ui`, rules from `@nativefirst/eslint-config`. This file holds what
the code does not say. Short on purpose.

## Read before you write

- **Any UI:** `node_modules/@nativefirst/ui/AGENTS.md` (the components, the
  templates, the themes). Build a page from its templates and components; this
  app has no styles of its own beyond `src/app/globals.css`.
- **Any code:** `node_modules/@nativefirst/eslint-config/AGENTS.md` (what lint
  and `yarn arch` refuse, and the shape to write instead). Its `README.md` has
  the reason for each rule.
- **Next.js:** `node_modules/next/dist/docs/`. This is Next 16: `src/proxy.ts`
  replaced `middleware.ts`, `params` and `searchParams` are promises, and
  `PageProps<'/[locale]'>` and `LayoutProps` are generated types (they
  exist after `yarn typecheck`, which runs `next typegen` first). Read the docs
  that ship with the installed version rather than trusting memory.

## There are no disable comments

No `eslint-disable`, no `@ts-expect-error`, no `@ts-ignore`, no `any`, no
baseline file. When a rule fires, change the code. If you are sure a rule is
wrong, stop and say so: rules are changed in `@nativefirst/eslint-config` for
every app, not silenced in one file. The pre-commit hook runs ESLint with
`--max-warnings 0`.

The same goes for the secret scan: no `gitleaks:allow` comment and no
`.gitleaksignore` file (the hooks and the workflow ignore the comment and refuse the file). A false positive
is the owner's to silence, in `.gitleaks.toml`.

## Where things go

```
src/
  app/[locale]/   routes: a page is a template from the design system plus content
  components/     design-system/        the app's own components that more than one page uses:
                                        atoms/, molecules/, organisms/, templates/
                  page-content/<page>/  a page's components
                  page-layout/          the frame around every page
                  providers/            the app's providers
  hooks/          client hooks that more than one component uses, name.hook.ts, every export `useName`
  actions/        server actions: validate the input, call a service
  services/       the server's logic; every file starts with `import 'server-only'`
  lib/            facades over third parties and app-wide plumbing (env, i18n, metadata)
  utils/          pure functions, one object parameter
  constants/      plain values
  types/          types only
  proxy.ts        the language redirect; its matcher leaves /api, /_next and files alone
  instrumentation*.ts  the environment check at start
e2e/              Playwright tests against the production build
```

**A component is a folder.** `name/name.tsx`, `name/index.ts`
(`export { Name } from './name';`), `name/name.test.tsx` when it has
something to get wrong, and its parts in `name/components/`, one folder
each. From outside its folder a component is imported by the folder
(`@/components/page-content/items/items-view`), never by the file, and
its parts are private to it: what others may use, its `index.ts`
re-exports. A folder under `src/components` holds at most five entries;
when a sixth is needed, some of them are parts of one of the others.
The list of pages, `page-content`, is the one exception: it holds as many pages
as the app has. So are the four lists of `design-system/`.
Nothing stands alone at the top of `src/components`: a component a second page
needs moves from `page-content/<page>/` to `design-system/<level>/` (atom: one
thing with no other shared component; molecule: made of atoms; organism: a
whole region of a page; template: arranges organisms, names no page). A level
imports from its own level or lower. `@nativefirst/ui` is for what names no
product concept, `design-system/` for what does. Create the folder when the
first shared component is created.
`yarn lint` and `yarn arch` enforce all of it; the table is in the rules
package's `AGENTS.md`.

A component's own files (`name.tsx`, `name.test.tsx`, `name.hook.ts`,
`name.types.ts`) count together as one entry toward the five, so the limit
bites on how many parts an owner has and how many folders a group holds.
A hook, a constant or a type with one user sits beside it (`name.hook.ts`,
`name.constants.ts`, `name.types.ts`). It moves to `src/hooks`, `src/constants`
or `src/types` when a second component needs it, and that includes an owner
sharing it with its parts or two sibling parts (a part never imports its
owner). Make a new component with `yarn new-component <path>` (the new folder,
for example
`src/components/page-content/awards/awards-view/components/awards-chart`),
never by hand: it makes `index.ts`, `name.tsx` and `name.test.tsx`, and refuses
a place the rules refuse. Parts nest at most two deep (an owner's parts and the
parts of a part); `yarn arch` refuses a third `components/` folder.

The layer rules (who may import whom) are enforced by `yarn arch`; the table
is in the rules package's `AGENTS.md`. Tests sit beside their file: `name.test.ts`
for logic (runs in Node), `name.test.tsx` for a component (runs in jsdom, with
`@testing-library/react`; `vitest.config.ts` has a project for each, and
`vitest.setup.ts` cleans up after every test). Shared test data lives in
`src/test-support/` (e.g. `makeAwardRow`), and test data is always made up, never a real
person's or company's name. A component test asserts something that can
be wrong (text that depends on a prop, a link's address, an edge case); there are no
snapshots, and a component with nothing to get wrong has no test. A component whose hook
reads the router is tested with `vi.mock('next/navigation', ...)` and nothing else mocked.
Stories-as-tests do not exist here, the browser checks are in `e2e/`.

## How a page is built

1. A folder under `src/app/[locale]/<name>/` with a `page.tsx`. It reads
   `params`, calls `isLocale(locale)` (else `notFound()`), loads the dictionary
   with `getDictionary(locale)`, and returns a template from `@nativefirst/ui`
   (`Page`, `ListPage`, ...) with content inside.
2. A page holds no lower-case HTML element, no `className`, no `style`: lint
   refuses them under `src/app`. The page's own pieces go in
   `src/components/page-content/<name>/` (a folder per component), built from the design system's
   components. A component with no state is a server component; one that uses
   hooks, context or Base UI starts with `'use client'`.
3. Metadata: `export const generateMetadata` calling `buildPageMetadata`
   (`src/lib/page-metadata.ts`) for title, description, canonical address and
   the address in every language. Add the page's path to `PUBLIC_PATHS` in
   `src/constants/app.ts` so `robots.ts` and `sitemap.ts` list it.
4. A page that loads data awaits it on the server: a service for the data, a
   server action for a mutation. A component never imports a service.
5. A route that loads slowly gets a `loading.tsx` (a skeleton). Unknown
   paths under a language reach `[...rest]/page.tsx`, which calls `notFound()`
   so the 404 keeps the language layout.

## Adding things

- **A string.** Write it in `src/lib/i18n/en.ts` (the shape of every
  dictionary), then in every other language file: the type checker lists what is
  missing. The dictionary is read in server components; pass strings down as
  props. Loading, error and not-found pages get no props from Next, so they read
  `useMessages()`: add to `dictionary.status` only what they need. A sentence
  with a value uses `{name}` and `formatMessage`; a count uses `PluralForms`
  (`zero` only for a language that has it: Latvian does, English does not) and
  `pluralise`. A test compares the placeholders of every language.
- **A language.** Add its code to `LOCALES` and `LANGUAGE_NAMES`
  (`src/lib/i18n/locales.ts`), a file `xx.ts` typed `Dictionary`, and a line in
  `get-dictionary.ts`. `negotiate-locale.ts`, the proxy, the sitemap and the
  language menu follow from `LOCALES`.
- **A filter on the list.** One place parses the search parameters:
  `src/lib/awards-query.ts`. Add the field to the type (`src/types/award.ts`), to
  the zod schema with a `.catch(default)` (a bad value must never throw), to
  `awardsQueryToParams`, to the filter that applies it (`awardsFilter` in
  `src/services/awards.ts`, and the in-memory copy in
  `src/services/awards-fixture.ts` that the browser checks use), to the form
  (`page-content/awards/awards-view/components/awards-form/components/awards-filters/`) and to the dictionary. Add the
  parse and the filter to their unit tests.
- **An environment variable.** Add it to the zod schema in `src/lib/env.ts` and
  to `.env.example`, and read it through `env`, never `process.env` elsewhere.
  `src/instrumentation.ts` loads the schema at start, so a wrong value stops the
  server with the variable's name in the message. A variable the production build
  needs must also be set in `.github/workflows/ci.yml` and in the `build:check`
  script in `package.json`.
- **A server-only file, and its test.** A file in `src/services` or `src/lib/db`
  starts with `import 'server-only'`. `vitest.config.ts` aliases that import to
  an empty module so a test can load the file.

## Commands

`yarn verify` runs `lint`, `typecheck`, `arch`, `test` and `build:check` in
that order and stops at the first failure: run it before calling work done.
Also: `yarn dev`, `yarn test:watch`, `yarn format` (Prettier), and `yarn e2e`
(builds, serves and tests in Chromium; `yarn e2e:install` once on a new
machine; `E2E_PORT=3230 yarn e2e` for another port, it is a shell variable and
is not read from `.env`). A production build needs `SITE_URL`: `build:check`
supplies a placeholder when the shell has none.

## The hooks

`git commit` runs a secret scan of the staged changes (gitleaks, which must be
installed) and lint-staged. `git push` scans the commits it sends for secrets,
then runs `arch`, `lint`, `typecheck`, `test` and `build:check`;
`PUSH=fast git push` scans, then runs `arch` and `typecheck` only, and never for a
push to `main` or `master`. Do not use `--no-verify`, and do not edit the hooks
to get past a failure: fix the failure. The workflow runs a secret scan and
`yarn verify` again on pull requests and on pushes to `main`.

`.claude/settings.json` allows the check commands exactly as written
(`yarn lint`, `yarn verify`, ...). A check with arguments (`yarn lint --fix`,
`yarn test --config x.mjs`) asks first.

A push with uncommitted changes to tracked files is refused for `main` and
`master`, and for any other branch it warns ("the checks ... on the files on disk,
which differ from what is being pushed...") and goes on. If you see that warning,
say so in your report and do not call the work ready until `yarn verify` has passed
on a clean checkout of the commit (a `git worktree`) or the pull-request workflow
has passed. Do not stash to get rid of it: the stash is shared between sessions.

## What is the owner's

Never do these without being asked in the conversation:

- Apply a database migration or run a backfill (generating a migration file is
  fine). There is no database in the starter; the rule holds when one is added.
- Merge into `main`, push to `main`, or force-push. Work on a branch.
- Change `@nativefirst/ui` or `@nativefirst/eslint-config` from here: they are
  tarballs in `vendor/`, updated from the factory repo (`yarn vendor`), and a
  fault in one is reported, not patched.
- Add a disable comment, a baseline, a `--no-verify`, or a dependency to get
  around a rule.
- Change `.githooks/`, `.gitleaks.toml`, `.claude/settings.json` or
  `.github/workflows/`: they are the gate, so the owner changes them. Propose the
  change; do not edit them.
- Deploy, publish, or do anything that spends money or is seen outside before
  the owner has seen it.
- The fast lane: `PUSH=fast` is for a push to a feature branch, never a way past
  a failing check. After using it, run `yarn verify` yourself before calling the
  work ready.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
