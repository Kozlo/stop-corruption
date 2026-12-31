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
  proxy.ts        the language redirect; its matcher leaves /api, /_next and paths with a dot alone
  app/unknown-address/  the one route that answers 404 for a path with a dot and no language (next.config.ts, rewrites)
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

**SQL is tested against a real Postgres.** `src/test-support/test-database.ts`
gives a test the app's own `Database` (Neon's HTTP driver, as `getDb` builds it)
over PGlite, an in-memory Postgres, with the migrations in `drizzle/` applied by
Drizzle's migrator: `openTestDatabase({ client: new PGlite({ extensions: { pg_trgm } }) })`
(the test creates PGlite, a dev dependency that only tests and `src/test-support/` import;
`migrations: n` stops after the first `n`, and `applyMigrations` applies the rest,
to test a migration on rows that exist). `db.batch` runs in one PGlite transaction.
A store that writes SQL takes the database as an argument (`databaseStore({ db })`,
`reportsStore({ db })`) so a test can pass this one. Examples:
`src/lib/schema.test.ts`, `src/services/reports-store.test.ts`. A new instance takes
about half a second: open one per file in `beforeAll` and `reset()` between tests.
It proves the SQL, not Neon's server (its version, limits, timeouts).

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

## Cache Components: a page that reads data

`next.config.ts` has `cacheComponents: true` and `partialPrefetching: true`
(`node_modules/next/dist/docs/01-app/01-getting-started/08-caching.md`, and
`02-guides/migrating-to-cache-components.md`). Every page is prerendered at build time
as a static shell, and what depends on the request or on data that is not cached streams in
behind a `Suspense` boundary. `yarn build:check` prints `◐` for `/[locale]` (`/lv`, `/en`,
`/ru`: the home page, whose figures stream in), for `/[locale]/contracts` (the list) and `/[locale]/contracts/of` (one company's or buyer's), for
`/[locale]/flags` (its counts stream in) and for `/[locale]/[...rest]`, `ƒ` for `/api/awards/csv`, `/api/awards/feed`, `/api/import`, `/api/reports` and `/unknown-address`, `○` for
robots, the sitemap, the icons and `/_not-found`. A route marked `ƒ` has no shell.

- **The list page** (`contracts/page.tsx`, at `/lv/contracts`: `LIST_PATH` in `src/constants/app.ts`, and
  `listPath`/`listHref` in `src/utils/list-href.ts` for every link to it) awaits `searchParams`
  below the boundary that `contracts/loading.tsx` is (the skeleton is its shell), so the build never asks the database.
  Its rows come from `getAwardsPage`, which starts with `'use cache'`,
  `cacheLife('minutes')` and `cacheTag(AWARDS_CACHE_TAG)`. The query is an argument, so each
  distinct filter set is one cache entry (an entry per search text, `searchedQuery`; they expire
  after the profile's time). A cached function cannot read `searchParams`, `cookies()` or `headers()`:
  read them outside and pass the value in. Entries live in one server instance and one
  deployment: they are not a store. **A visitor can see rows up to the `minutes` profile old.**
- **The figures that need no query** (the home page's and the counts on "Red flags":
  `getAwardsTotal`, `getViewCounts`, `getLastImportedDay`) start with `'use cache: remote'` and
  `cacheLife('days')`, with the same tag: one entry for all server instances, kept until the daily
  import. The reason is the bill (2026-12-31): Neon charges for the time the database is awake, and
  a plain entry is gone with its instance, so every visit woke it. A read added to the home page or
  to `/flags` is cached the same way. Rows changed by hand, not by an import, show there within a day.
- **The contract lists, the CSV and the feed are behind a browser check** in Vercel's firewall (the
  rule "Browser check on contracts and downloads", since 2026-12-31, not in this repo): crawlers read
  them about once a minute and kept the database awake. A feed reader, a script and a search
  engine get no answer from them until that rule is switched off.
- **The home page** (`(home)/page.tsx`, since 2026-12-16; before that the home page was the
  list) is a landing page: `Band`s with a `Hero`, sections and a closing panel, its text in
  `home` of every dictionary (`xx-home.ts`), built in `page-content/home/home-view`. Only its row
  of figures reads data, behind its own `Suspense`. The old addresses of the list (the home page
  with a query, `/lv?winnerId=…`) are sent to `/lv/contracts` with the query by `src/proxy.ts`
  (308), and `/xx/data` by `next.config.ts`. The home page itself never takes a query.
  Its motion is CSS in `globals.css` (`sc-enter`, `sc-reveal`, `sc-lift`): only under
  `prefers-reduced-motion: no-preference`, and scroll reveals only where `animation-timeline:
view()` exists, so nothing is ever hidden for a browser or visitor that runs none of it.
- **The daily import** (`src/app/api/import/route.ts`) calls `revalidateTag(AWARDS_CACHE_TAG,
'max')` after each run: the first visit after it to each query is still served the old
  entry while a new one is made, and the next gets the new rows. A mutation that must show at
  once is a server action that calls `updateTag(...)` (only allowed there).
- **Today's date.** `new Date()` and `Date.now()` in a server component fail the prerender
  and are logged as an error on every visit if they come before request-time data the
  runtime prerender cannot see: call `await connection()` first (the list page does, after its
  cached reads), read it in a client component, or cache it.
- **`params`, `searchParams`, `cookies()`, `headers()` and anything uncached** are read in a
  component that sits inside `Suspense` (a `loading.tsx` is one). The fix for "uncached or
  runtime data during prerendering" is the boundary, never `export const instant = false`
  (the route then blocks, and its shell is empty: `e2e/prerendered-shell.spec.ts` fails).
- **Not allowed with Cache Components:** `dynamicParams`, `runtime`, `dynamic`, `revalidate`
  and `fetchCache` exports. A language that is not in `LOCALES` is a 404 by the `notFound()`
  calls in the locale layout and the pages.
- **A status of 404 needs care.** A `notFound()` called after the shell has been sent answers
  200 (`loading.md`, "Status codes"): a page that reads `searchParams` or data below
  `loading.tsx` and then calls `notFound()` answers 200 with the not-found page in it.
  A future page for one award or one company would hit this: look the id up above the boundary,
  or in a cached function, before the shell. `e2e/not-found.spec.ts` asks every address that
  must be 404 over plain HTTP and fails on a 200 (seen failing for a probe page that did it).
- **Known limit, not solved (the owner's default):** an unknown path under a language
  (`/lv/nothing`) answers 404 with an empty shell (`<html id="__next_error__">`, no `lang`, no
  text) and the not-found page appears once the scripts have run: Next's behaviour for a
  `notFound()` while the route is prerendered. The status is right, the HTML as sent is not.
- **A path with a dot and no language** (`/a.b/x`) skips the proxy (so a file of `public/` is
  served as it is) and, rendered by Next, would be kept in its cache one entry for each address
  (measured: 100 files on disk for 20 addresses). `rewrites` in `next.config.ts` sends every such
  path whose first segment is no language, `_next` or `api` to `src/app/unknown-address`, which
  answers 404 for every method: no file is written (`e2e/unknown-language.spec.ts`, which
  brings its own file in `public/` with `e2e/public-fixture.mjs`; the teardown that removes it
  is `scripts/e2e-global-teardown.mjs`, in `scripts/` because the lint rule against default
  exports exempts that folder). The rewrite is checked after the static files and routes and
  **before the dynamic ones**: a dynamic route added outside `[locale]` (`app/[slug]`,
  `app/.well-known/[name]`) is answered 404 from it unless its first segment is added to the
  lookahead in `source`. `/api/import` is a route handler under `api`.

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
  **An exact-id filter** (`winnerId`, `authorityId`: one company's or one buyer's contracts) is
  another kind: it is parsed in the same place (its spaces, dashes and `LV` taken off with
  `registrationNumber`, as the import does; a bad value, and a personal code, is ignored), it is
  applied by `exactly` in `awards.ts` and its fixture copy, and it is
  not a field of the form: `AwardsFilters` keeps it as a hidden input outside `ACTIVE_FIELDS`, so
  changing another filter keeps it, and so does Clear; "All contracts" above the title leads out. A link to the
  view is made with `awardsQueryToParams`. The view's addresses, like
  every address of the list with a query, are kept from crawlers in `robots.ts` (the robots that draw a shared link's preview are let in).
  **It is drawn by a route of its own**, `contracts/of/page.tsx`: `src/proxy.ts` rewrites
  `/lv/contracts?winnerId=…` to it, and the visitor's address stays the list's. Its
  `generateMetadata` reads `searchParams`, so its title is the name; the list's own page reads none
  there, which would take its title out of the shell (`e2e/prerendered-shell.spec.ts` checks it).
  Both draw `contracts/awards-list.tsx`. There the ready-made views are left out and the filter is
  folded (`AwardsFilters`, `folded`), so that the contracts follow the summary.
- **What a contract is for** (`title`, since 2026-12-28) is chosen by the import, in one place:
  `contractTitle` (`src/utils/contract-title.ts`): the contract's title, or its lot's
  name where the title says nothing ("Contract No. 5"). **A title can name a private
  person**, so a contract that a person won or bought has none (the table's check refuses one), and
  no contract takes a text that a person's contract, its lot or its procurement has, or one with
  the person's name in it (`personTexts`, one day's notices of a procurement together). A change to the rule reaches old rows only when
  their days are read again (README, step 8). It is shown over the line below, and `title=` finds
  every word typed, in any order (`titleHas` in `awards.ts`).
- **What was bought** (`cpv`, the notice's main CPV code: one for all its lots, the feed has none
  per lot, so no text calls it the contract's) is a line under the buyer's name, and a
  column of its own only where the buyer's column is left out: the table has no width for both. Its
  name comes from `getCpvNames` (`src/lib/cpv/`, where the source and the licence are written) through
  `cpvName`, on the server only: a file of names is half a megabyte, so never pass one to a client
  component. `lv.json` and `en.json` are the EU's, word for word; `ru.json` is our own, groups only.
  The filter (`cpv=45`) is by the 45 main groups, `CPV_GROUPS`.
- **The CSV download and the feed** (`/api/awards/csv`, `/api/awards/feed`): the list's own
  parameters plus `lang=`, parsed by `parseAwardsQuery`, read through `getAwardRows`
  (`src/services/awards-export.ts`, cached as the list is), written by `src/lib/awards-export.ts`.
  A new column goes last in `AWARD_CSV_COLUMNS` (a reader may count them) and in `download.columns` of every dictionary. The feed is
  always newest first (`feedQuery`), so its address carries no order. `robots.ts` keeps `/api/`
  from crawlers. Both routes read their address with `readExportRequest`
  (`src/lib/awards-export-request.ts`): one that says the same as another in more or other
  parameters is redirected (307) to the one `exportHref` writes, before any row is read, and a
  parameter must read back from `exportHref` as itself, or the redirect repeats (the test follows
  it). `HEAD` answers the headers alone. The answers carry `Vercel-CDN-Cache-Control`
  (`EXPORT_CDN_CACHE`, for Vercel's CDN only) and the import's tag, `Vercel-Cache-Tag: awards`.
- **A ready-made view** (the page "Red flags", `/flags`, and the note above the list):
  its id in `AWARD_VIEW_IDS` (`src/constants/award-views.ts`), its filters and strength in
  `AWARD_VIEWS` (`src/utils/award-view.ts`), and its text in `views.items` of every
  dictionary. The list shows a view's note only when its filters are exactly the view's;
  the counts are the list's own (`getViewCounts`). A view uses existing filters: a new
  signal is a filter first (above).
  **A visitor meets two names only**: a red flag ("Riska pazīmes": the menu, the page, the row of
  links above the list, the note) and a mark ("Atzīmes": the column, the page about the data).
  "View" is the code's word: it is in no text of a dictionary.
- **Adding prices up** happens in one place only, `SPLIT` in `src/services/awards.ts` (the filter
  "small purchases that add up", the owner's exception of 2026-12-16): only a price that is the
  contract's own, each procedure once at its largest price. Anywhere else the rule of
  `docs/RESEARCH.md` section 3 holds: the site never sums prices.
- **The winner's turnover against the price** is read in one place, the
  `report` join and `COMPARABLE` in `src/services/awards.ts`; the row's mark, the
  `share` filter and the `share` sort all use it, and `awards-fixture*.ts`
  repeats the rule for the browser checks. `awards-database.test.ts` runs the
  list's SQL on the test database (`src/test-support/test-database.ts`). A
  definition with a TypeScript twin in `src/utils` (one year's part of the price
  and the term, `contract-term.ts`; the kind of procedure and the mark "one
  tender", `procedure-kind.ts`) changes in both places, and
  `awards-definitions-database.test.ts` fails until they agree.
- **A mark on a row** (since 2026-12-16) goes in the column "Marks",
  `marks-cell`, written out in full, and nowhere else in the row: a figure's
  cell says what the figure is and no more. A new mark is a badge there, in
  the order of the columns before it. The price and the tenders cells are
  one component (`figure-cell`, with `kind`): the table's `components/`
  folder is full at five entries.
- **An environment variable.** Add it to the zod schema in `src/lib/env.ts` and
  to `.env.example`, and read it through `env`, never `process.env` elsewhere.
  `src/instrumentation.ts` loads the schema at start, so a wrong value stops the
  server with the variable's name in the message. A variable the production build
  needs must also be set in `.github/workflows/ci.yml` and in the `build:check`
  script in `package.json`.
- **Another site's script, font, picture or address.** `next.config.ts` sends the kit's response
  headers (`node_modules/@nativefirst/kit/AGENTS.md`, "Security headers"), whose policy allows
  this site only: add the host by name to `APP_SOURCES`. The theme and the scheme are read there
  too, so change them in `src/lib/site-theme.ts` only. `e2e/response-headers.spec.ts` fails for
  a page that needs something the policy does not name.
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

`yarn dev` answers this machine (`localhost`, `*.localhost`) and addresses, not names of other
sites (`scripts/refuse-other-hosts.mjs`, which has the rule); a new script that starts `next dev`
loads that file too.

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

- Apply a database migration (`yarn db:migrate`) or run a backfill (generating a migration file is
  fine). There is no database in the starter; the rule holds when one is added.
- Merge into `main`, push to `main`, or force-push. Work on a branch.
- Change `@nativefirst/ui`, `@nativefirst/kit` or `@nativefirst/eslint-config` from here: they are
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
