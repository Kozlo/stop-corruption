# Stop Corruption

Pretkorupciju (EN Anti-Corruption, RU Антикоррупция; before 2026-12-16 the Anti-Corruption Database), at pretkorupciju.lv: every
public procurement contract awarded in Latvia since 25 October 2023, who bought,
who won, for how much, with how many tenders, and how old the winning company
was on the day. Built again from the Procurement Monitoring Bureau's open JSON
feed and the Register of Enterprises' open data (both CC0). It replaces the
Angular and Express app whose feed ended in December 2025.

Made with `yarn create-app` from the factory's starter (factory run 11,
`runs/2026-12-01-stop-corruption/` in the factory repo, holds the research and
the decisions).

An agent working here reads [`AGENTS.md`](./AGENTS.md) first.

Why the site shows what it shows, which red flags have a test behind them, and
who else does this kind of work: [`docs/RESEARCH.md`](./docs/RESEARCH.md).

## What it is made of

| Part               | What                                                                                                                                             |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Framework          | Next.js 16 (App Router), React 19, TypeScript 6 (strict), Node 24, yarn 1                                                                        |
| Design system      | `@nativefirst/ui`: every page is one of its templates with content in it                                                                         |
| Rules              | `@nativefirst/eslint-config`: lint, Prettier, the TypeScript base, and the layer rules run by `yarn arch`                                        |
| Languages          | Latvian (the default), English and Russian: a `[locale]` route segment, a dictionary per language, `src/proxy.ts` picks one from the browser     |
| Data               | Postgres on Neon through Drizzle (`src/lib/schema.ts`, migrations in `drizzle/`), filled by a daily import (`src/app/api/import`, `vercel.json`) |
| Validation         | zod, for the environment (`src/lib/env.ts`), the list's search parameters and the form's server action                                           |
| Tests              | Vitest for logic (`name.test.ts` beside its file), Playwright for the browser (`e2e/`)                                                           |
| Gates              | git hooks in `.githooks/`, and a pull-request workflow in `.github/workflows/ci.yml`                                                             |
| Agent instructions | `AGENTS.md` (what a coding agent must know), `CLAUDE.md` (imports it), `.claude/settings.json` (lets an agent run the check commands unprompted) |

The three `@nativefirst/*` packages are in `vendor/` as tarballs, committed, so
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
yarn db:migrate       # applies the migrations the database does not have (the owner's; "Migrations and the first fill")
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

## Updating the vendored packages

From the factory repo, not from here:

```bash
yarn vendor ../path/to/this-app            # the released versions
yarn vendor ../path/to/this-app --dev      # a unique development version, to try a change
```

Then `yarn install` in the app. Yarn 1 reuses a cached copy of a `file:` tarball
whose version did not change: bump the package's version in the factory before
a release, or use `--dev`. Commit `vendor/`, `package.json` and `yarn.lock`
together.

## The data

- **Source.** One JSON file a day from `open.iub.gov.lv/data/notice/`, from 25
  October 2023; the day's file appears at about 02:13 Riga time the next day.
  Twelve notice types count as awards (every result notice but design
  contests). A row is one winning party of one contract of one lot. A
  correction carries the notice it replaces (`clonedFrom`); replaced and
  cancelled rows are kept and flagged, not shown.
- **What the first version leaves out.** For 25 October 2023 to the end of 2025
  two kinds of procurement were published only in the old XML feed (projects
  under the Cabinet's rules No. 104, public-service providers' guidelines):
  about 6 to 12 of every 100 awards. The page says so. Everything before 25
  October 2023 is in the XML archive (`open.iub.gov.lv/data/xml/`, 2013 to 10
  December 2025) and in the old app's MongoDB Atlas database.
- **Private persons** are never stored by name or id: a winner or a buyer the
  feed marks as a natural person, or whose 11-digit id starts below 40 (a
  personal code, also with a sign between its two parts or words around it), is a
  "private person" row, and a CHECK constraint refuses a name or an id on one. So
  is a winner from Estonia or Lithuania with a personal number of 11 digits, told
  by its date and its check digit (companies there have 8 and 9 digits).
- **Registration numbers** are stored as their eleven digits however the notice
  writes them (spaces, dashes, `LV` in front: `src/utils/registration-number.ts`);
  the number of a winner from another country stays as it is written, except that
  one from Estonia or Lithuania may have a Latvian number.
- **Registration dates** come from data.gov.lv's datastore copy of the
  Register of Enterprises, looked up for new winners at import, retried at the
  end of every run for any winner with none (and weekly for one the register
  did not hold yet).
- **Annual reports** of the winners (turnover, profit, equity, employees, for
  financial years that ended in 2020 or later) come from the same datastore:
  the Register of Enterprises' annual-report tables (`27fcc5ec-…`, one row per
  report, joined on the statement to the income statements `d5fd17ef-…` and
  the balance sheets `50ef4f26-…`). Only the company's own report (`UGP`) is
  taken, never a group's (`UKGP`); a figure given in thousands is multiplied by
  1,000, and a statement in another currency or scale is left out. A report is
  keyed by the day its financial year ended (not always 31 December). A
  company in the register is asked again 30 days after it was last asked
  (`companies.reports_checked_at`), and its rows in `company_reports` are then
  replaced whole when the register has statements for it, so a period the
  register withdrew disappears. A company the answer has no statement for at
  all keeps the rows it has (and is marked as checked): a report that the
  register withdraws stays here until the company has another. A statement
  whose days are not real days, whose figure is 1e14 euros or more, or whose
  head count is negative or above 2,147,483,647 is left out and counted in the
  log; an answer the datastore says it cut is an error and saves nothing. When
  the save of a batch fails, its companies are saved one by one, and one that
  still fails is marked as checked with its rows as they were and its id
  logged, so one statement cannot hold the queue. The daily import does up to
  1,000 companies at the end of a run while 30 seconds of its five minutes are
  left; a lookup that fails is logged and never fails the import.
- **The winner's turnover beside the price** (the list's column, filter and
  sort). A row's report is the winner's last report that ended before the
  decision day. A row is "comparable" when it has a price, one party (a group's
  price is the whole group's), is not a framework agreement, and has a report
  with a turnover of 0 or more that ended at most 24 months before the
  decision. Only a comparable row gets the badge ("contract 2.0×", or "no
  turnover"), matches the filter `share` (at least half, the whole or twice the
  turnover, a multiplication, never a division) or is ordered by the sort
  `share`. What is set against the turnover is one year's part of the price:
  the price itself when the contract's term (its end less its start, or else
  less its conclusion) is not stated or is at most 380 days, else the price
  times 365.25 over the term (380 days is the longest term that rounds to
  twelve months, and a one-year contract is often signed some days before it
  starts: no row says "for 1 year" under its price and is compared by year). A badge is a lead, not a finding: it sets two
  numbers side by side. The definition is written once, in
  `src/services/awards.ts`, and once in TypeScript (`src/utils/contract-term.ts`)
  for the badge and the browser checks; a test holds the two together.
- **The kind of procedure and one tender in a competition** (the filters
  `procedure=competition|direct|unstated` and `single=1`, and the buyer's
  panel). `direct` is a procedure without a call for competition
  (`neg-wo-call`), a voluntary notice (`*-exante`), or a notice that states a
  reason for awarding without a call (`direct_reason`, whatever the procedure
  type says: some state `open` and a reason); `competition` any other
  stated procedure type; `unstated` none (every `mk-result` and
  `sps-iv-result`, and every row imported before the procedure type was kept,
  until its day is read again). A row is marked "one tender" when it is a
  competition with exactly one tender and not a framework agreement (the
  Procurement Monitoring Bureau's own definition of its indicator); the buyer's
  single-tender share counts the lots of the same rows, each lot once (a lot
  won by a group has a row for each party). In `src/services/awards.ts`,
  `src/services/awards-panels.ts` and `src/utils/procedure-kind.ts`.
- **Search** ignores case and Latvian diacritics: the import stores each name a
  second time normalized (`src/utils/search-text.ts`), and the typed text is
  normalized the same way.

### The daily import

`GET /api/import`, called by Vercel's cron at 03:00 UTC (`vercel.json`) with
`Authorization: Bearer $CRON_SECRET`. With no parameters it imports yesterday
(Riga time) and looks again at the six days before; `?date=yyyy-mm-dd` imports
one day; `?from=…&to=…` a range of at most 62 days, oldest first. An unchanged
day costs one request (ETag). `&force=1` reads each day of the range again
whether or not its file changed (no ETag is sent), so rows written before a
column existed get its value; any other value of `force` is the same as none.
A day that is not published yet is recorded as
`missing`, not as empty. The answer lists each day's status (`imported`,
`unchanged`, `missing`, `failed`, `skipped` when the run's time ran out),
how many registration dates were filled (`healed`) and how many companies'
annual reports were asked for (`reportsChecked`) and, when that pass ended
with an error, a short text (`reportsError`, otherwise `null`). `import_days` in the database is the
record of what was imported.

When it stops, two things say so. The page shows "data up to" and a warning
after three days. And `.github/workflows/freshness.yml` reads that line from
https://pretkorupciju.lv/lv every morning at 06:00 UTC and fails when the day is
more than two days old, or the page does not answer: GitHub emails the failed
run to whoever last changed its cron line. GitHub turns off a scheduled
workflow in a public repository after 60 days without a commit, with a warning
email first. The workflow asks the API to keep itself enabled on every run,
which should reset that count (not verified). If the warning still comes,
don't ignore it: re-enable the workflow under Actions, or push any commit.

### Migrations and the first fill: the owner's

No agent writes to the database. The order:

1. Apply the migrations: `yarn db:migrate`. It reads `DATABASE_URL` from the
   shell, else from `.env.local`, else from `.env`, goes through Neon's
   **direct** address (the host without `-pooler`, worked out from a pooled
   one), says which host and which migrations before it applies them, all in one
   transaction, and prints the reason when it fails (`drizzle-kit migrate`, which
   keeps the same record, fails without one).
   `0000` enables `pg_trgm`, `0001` makes the tables, `0002` adds
   `company_reports`, `companies.reports_checked_at` and `awards.parties`
   (with a one-time fill of `parties` added by hand at the end of the file),
   `0003` adds two indexes for the views of one company and one buyer,
   `0004` adds ten nullable columns to `awards` and nothing else: the
   procedure's facts as the notice states them (`procedure_type`,
   `legal_basis`, `direct_reason`, `nature`, `cpv`, `price_only`,
   `lot_framework`) and the contract's days (`concluded`, `contract_start`,
   `contract_end`). Rows that exist get null in each until step 7.
   `0005` adds two nullable columns to `awards`, what the contract is for
   (`title`, and `title_search` for the search), an index for the search and a
   check that a contract a private person won or bought has none. Rows that
   exist get null in both until step 8.
2. Set `CRON_SECRET` (at least 16 characters) in the Vercel project.
3. Merge, so production has the import (preview deployments are behind
   Vercel's sign-in, which `curl` cannot pass without a bypass secret).
4. Fill from the first day, a month per request, oldest first, against
   production:

   ```bash
   curl -H "Authorization: Bearer $CRON_SECRET" "https://stop-corruption.vercel.app/api/import?from=2023-10-25&to=2023-10-31"
   curl -H "Authorization: Bearer $CRON_SECRET" "https://stop-corruption.vercel.app/api/import?from=2023-11-01&to=2023-11-30"
   # … one month at a time, to yesterday
   ```

   A `skipped` or `failed` day: repeat the same range (imported days answer
   `unchanged` at once).

5. Then fill the reports once, against production, repeating the call until
   `left` is 0 (each call asks in batches of 200 companies for up to 200
   seconds, and answers `{ "checked": …, "reports": …, "left": … }`; a status
   500 with an `error` means a lookup failed or its answer was cut, or the last
   count failed (`left` is then `null`): what was saved before it stays, call
   again):

   ```bash
   curl -H "Authorization: Bearer $CRON_SECRET" "https://stop-corruption.vercel.app/api/reports"
   ```

   It is not in `vercel.json`: the daily import keeps the reports current after
   the first fill.

6. If the nightly import (03:00 UTC) ran between step 1 and the deployment of
   the code of step 3, it wrote `parties` as 1 for the groups of that day, and
   the day is not read again while unchanged. Run the migration's `UPDATE`
   once more, through the direct address (it can be run any number of times):

   ```sql
   UPDATE "awards" SET "parties" = "counted"."n"
   FROM (
     SELECT regexp_replace("id", ':[0-9]+$', '') AS "winner_key", count(*)::int AS "n"
     FROM "awards" GROUP BY 1 HAVING count(*) > 1
   ) AS "counted"
   WHERE regexp_replace("awards"."id", ':[0-9]+$', '') = "counted"."winner_key";
   ```

7. Read the history again, once, so that the rows imported before `0004` get
   its ten columns. In this order: apply `0004` (step 1), then deploy the code
   that writes the columns (merge), then the walk, from your machine against
   production:

   ```bash
   node scripts/reimport.mjs --dry-run   # the ranges it will ask for, nothing is asked
   CRON_SECRET='…' node scripts/reimport.mjs
   ```

   It asks `/api/import?from=…&to=…&force=1` from 25 October 2023
   (`--from` for another first day) to yesterday in Riga time, 31 days per
   request, oldest first, against `https://pretkorupciju.lv` (`--site` for
   another; plain `http:` only for `localhost`, `127.0.0.1` and `[::1]`, so
   the secret is never sent unencrypted), and prints one line per request: the range, the days imported,
   the rows written and how long it took. A request can take up to five
   minutes, but in the walk of 7 December 2026 the last four requests took 4
   to 9 seconds each: expect minutes, not hours. The import stops starting days after
   200 seconds and answers the rest `skipped`: the walk goes on from the first
   day that is `skipped` or `failed`, after a pause of 15 seconds when that day
   failed. A day that fails three times in a row is stepped over, with a line
   at once that names it and gives the import's error for it, and the exit
   code is then 1 (read such a day again with `?date=…&force=1`). Three days
   stepped over in a row, with no day read in between, are an outage of the
   feed or the database: the walk stops with code 2 and says to start again
   with `--from` the first of them. Whatever the exit, the days stepped over
   are listed before it. A request the site does not answer (no
   answer, a time-out, a status other than the import's) counts against no
   day: three in a row stop the walk with code 2 and say from which day to
   start again (`--from`). A refused secret (401) or range (400), or a
   redirect (give `--site` the address the site answers on: `https://www.…`
   redirects), stops it at once, also with code 2. It can be stopped and
   started again at any time (`--from` the day it had reached): reading a day
   twice changes nothing. Until it has run, old rows have no kind of
   procedure and no term, and only the turnover comparison is as it was (an
   old row is compared by its whole price). Every old row reads "procedure not
   stated", none has the one-tender mark, the filter for competitions finds
   none of them, and a buyer's panel counts no competition. So run the walk
   straight after the deployment.

8. Read the history once more, so that the rows imported before `0005` get
   their titles: the same walk as step 7, after `0005` is applied and the code
   that writes the titles is deployed. A database that is filled for the first
   time (step 4) with that code needs neither walk. Until it has run, an old
   row shows no title and the search by title does not find it; nothing else
   changes.

The code needs `0002`, so apply it before the merge (step 1). On a database
without it every day of the import fails (it writes `awards.parties`) and the
cron answers 500, with nothing lost; the reports pass would fail on
`reports_checked_at`, but it is caught and logged. Apply `0004` before the
merge too, and here more than the import is at stake: the list itself reads
its columns, so on a database without them every list page and every buyer's
panel fails (and every day of the import), until it is applied. The same holds
for `0005`: apply it before the merge. The code that runs before the merge does
not know its columns and works as it did.

## What it leaves out, and why

- **No accounts, no sessions, no analytics, no email.** Each is a product
  decision.
- **No public JSON API.** Nothing takes a query from a visitor but the list's
  filters.
- **No component of its own.** If a piece would be useful in every app, it
  belongs in `@nativefirst/ui`; a fault found in the package is reported, not
  patched here.
- **No working list with JavaScript off.** The list streams behind
  `loading.tsx`, so with scripts disabled it shows its loading skeleton and no
  rows. The filter is still a plain `GET` form and the links are plain links.

### Known limits

- `/xx`, a first segment that is not a language, is redirected by the proxy to
  `/<negotiated language>/xx`, which is a 404 in that language. `/xx` (a bad
  language) cannot be told from `/data` (a missing language; `/<language>/data`,
  the old site's address, redirects to the list).
- Before the page has loaded its scripts, the filter form is a plain `GET` and
  sends its empty fields (`?authority=&winner=...`) and the sort as `order`,
  which the server reads too.
- The list's table is as wide as its headers and longest badges allow. In
  Latvian and English it fits a window of 1280 pixels; in Russian it is wider
  (1346 pixels in a frame of 1166, measured on the fixture rows) and scrolls
  inside its frame.
- Prices of a consortium's contract are shown once per party, and a contract
  over several lots once per lot: the list never adds prices up. The panels
  above the view of one company or one buyer count the same rows, so their
  "contracts" are rows of the list (one per party and per lot, like the list's
  own count), and the buyer's share of one-tender contracts is a share of those
  rows. The panels do not follow the list's other filters.
- The company panel has no link to the register's own search: no stable
  address by registration number was found. Search engines are kept off every
  address of the list with a query by `robots.txt`, the per-company and per-buyer
  ones among them; the robots that draw the preview of a shared link are let in,
  and find the company's or the buyer's name in the title. Since
  31 December 2026 a browser check in Vercel's firewall stands before every list
  and download (`AGENTS.md`, "Cache Components"), so while it is on neither a
  search engine nor a preview robot gets them, the plain list included.
- After choosing a language from the menu with the keyboard, focus is on the
  page body: it is lost in the navigation.

## Licence

The code of this app is under the MIT licence: see [`LICENSE`](./LICENSE).

The three packages in `vendor/` (`@nativefirst/ui`, `@nativefirst/kit` and
`@nativefirst/eslint-config`) are the author's own work, included so that the
app builds without access to another repository. They are not covered by the
MIT licence of this repository.

The Latvian and English names of the CPV codes (`src/lib/cpv/lv.json` and `en.json`) are not covered by
it either: they are © European Union, from the Publications Office's
[eForms SDK](https://github.com/OP-TED/eForms-SDK), under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), names unchanged. The Russian ones
(`ru.json`) are this project's own translation of the groups.
