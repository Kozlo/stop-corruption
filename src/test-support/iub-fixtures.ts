import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

/**
 * A saved day file of the open-data feed (`<dd-mm-yyyy>`), as the feed served
 * it. They are real days, gzipped; tests read them and never ask the network.
 */
export const readDayFile = ({ name }: { name: string }): unknown[] => {
  const raw = gunzipSync(
    readFileSync(new URL(`../../test-fixtures/iub/${name}.json.gz`, import.meta.url))
  );
  const parsed: unknown = JSON.parse(raw.toString('utf8'));
  if (!Array.isArray(parsed)) throw new Error(`${name} is not a list of notices`);
  return parsed;
};
