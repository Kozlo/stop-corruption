// Reads every day file again, from the first one to yesterday, through the
// site's own import with `force=1`: rows imported before a column existed get
// its value. For the owner to run once, after the migration and the deployment
// (README, "Migrations and the first fill").
//
//   CRON_SECRET='…' node scripts/reimport.mjs [--from 2023-10-25] [--site https://pretkorupciju.lv] [--dry-run]
//
// A range of at most 31 days per request, oldest first. The import stops
// starting days after 200 seconds and reports the rest `skipped`; the walk goes
// on from the first day that is `skipped` or `failed`. A day that fails three
// times in a row is stepped over, listed at the end, and the exit code is 1.
// A wrong secret (401) or a refused range (400) stops the walk with code 2.
// `--dry-run` prints the ranges and asks nothing.
//
// Plain Node, no package. The decisions are in `src/utils/reimport-walk.ts`,
// where the tests reach them; Node loads that file as it is (it strips the types).
// The request goes through `node:https` rather than `fetch`: an answer takes up
// to five minutes, and `fetch` gives up waiting for the headers after 300 seconds.
import http from 'node:http';
import https from 'node:https';
import { parseArgs } from 'node:util';
import {
  WALK_FIRST_DAY,
  allRanges,
  describeRequest,
  isDay,
  nextRange,
  nextState,
  readAnswer,
  startWalk,
  yesterdayInRiga,
} from '../src/utils/reimport-walk.ts';

/** Longer than the route's 300 seconds, so the site, not this script, ends a request. */
const REQUEST_TIMEOUT_MS = 330_000;

/** A pause after a request that failed outright, so a site that is down is not asked at once again. */
const RETRY_PAUSE_MS = 15_000;

const usage = (message) => {
  console.error(`reimport: ${message}`);
  process.exit(2);
};

const readOptions = () => {
  const { values } = parseArgs({
    options: {
      from: { type: 'string', default: WALK_FIRST_DAY },
      site: { type: 'string', default: 'https://pretkorupciju.lv' },
      'dry-run': { type: 'boolean', default: false },
    },
  });
  if (!isDay({ text: values.from })) usage(`--from is a yyyy-mm-dd day, not ${values.from}`);
  const site = URL.canParse(values.site) ? new URL(values.site) : null;
  if (site === null || !['http:', 'https:'].includes(site.protocol)) {
    usage(`--site is an http or https address, not ${values.site}`);
  }
  return { from: values.from, site, dryRun: values['dry-run'] };
};

/** One GET; resolves with the status (0 when there was no answer) and the text. Never rejects. */
const ask = ({ url, secret }) =>
  new Promise((resolve) => {
    const client = url.protocol === 'http:' ? http : https;
    const request = client.get(
      url,
      { headers: { authorization: `Bearer ${secret}` }, timeout: REQUEST_TIMEOUT_MS },
      (response) => {
        let body = '';
        response.setEncoding('utf8');
        response.on('data', (chunk) => {
          body += chunk;
        });
        response.on('end', () => resolve({ status: response.statusCode ?? 0, body }));
        response.on('error', () => resolve({ status: 0, body: '' }));
      }
    );
    request.on('timeout', () => request.destroy(new Error('no answer in time')));
    request.on('error', () => resolve({ status: 0, body: '' }));
  });

const importUrl = ({ site, range }) => {
  const url = new URL('/api/import', site);
  url.searchParams.set('from', range.from);
  url.searchParams.set('to', range.to);
  url.searchParams.set('force', '1');
  return url;
};

const dryRun = ({ from, end, site }) => {
  const ranges = allRanges({ from, end });
  for (const range of ranges) console.log(`${range.from} to ${range.to}`);
  console.log(`${ranges.length} requests to ${site.origin}, if every day is read at the first try`);
};

const walk = async ({ from, end, site, secret }) => {
  let state = startWalk({ from, end });
  let range = nextRange({ state });
  while (range !== null) {
    const started = Date.now();
    const answer = readAnswer(await ask({ url: importUrl({ site, range }), secret }));
    const seconds = Math.round((Date.now() - started) / 1000);
    console.log(describeRequest({ range, answer, seconds }));
    if (answer.kind === 'fatal') usage(`stopped: ${answer.message}`);
    if (answer.kind === 'error') await new Promise((done) => setTimeout(done, RETRY_PAUSE_MS));
    state = nextState({ state, range, answer });
    range = nextRange({ state });
  }
  return state.steppedOver;
};

const main = async () => {
  const { from, site, dryRun: dry } = readOptions();
  const end = yesterdayInRiga({ now: Date.now() });
  if (from > end) usage(`--from ${from} is after yesterday (${end})`);
  if (dry) {
    dryRun({ from, end, site });
    return;
  }
  const secret = process.env.CRON_SECRET ?? '';
  if (secret === '') usage('set CRON_SECRET in the environment');
  const steppedOver = await walk({ from, end, site, secret });
  if (steppedOver.length === 0) {
    console.log(`Done: every day from ${from} to ${end} was read again.`);
    return;
  }
  console.log(`Done, except ${steppedOver.length} day(s) that failed three times in a row:`);
  for (const day of steppedOver) console.log(`  ${day}`);
  console.log(`Read one again with: /api/import?date=<day>&force=1`);
  process.exitCode = 1;
};

await main();
