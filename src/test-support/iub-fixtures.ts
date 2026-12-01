import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

/**
 * A day file of the open-data feed (`<dd-mm-yyyy>`), gzipped, in the shape the feed
 * serves. What it says is made up; tests read it and never ask the network.
 */
export const readDayFile = ({ name }: { name: string }): unknown[] => {
  const raw = gunzipSync(
    readFileSync(new URL(`../../test-fixtures/iub/${name}.json.gz`, import.meta.url))
  );
  const parsed: unknown = JSON.parse(raw.toString('utf8'));
  if (!Array.isArray(parsed)) throw new Error(`${name} is not a list of notices`);
  return parsed;
};
