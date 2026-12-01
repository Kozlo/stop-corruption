import 'server-only';
import { z } from 'zod';
import {
  LATVIAN_ID_PATTERN,
  REGISTER_RESOURCE_ID,
  REGISTER_SQL_URL,
  REGISTER_TIMEOUT_MS,
} from '@/constants/import';
import type { Register, RegisterEntry } from '@/types/import';

const responseSchema = z.object({
  success: z.literal(true),
  result: z.object({
    records: z.array(
      z.object({
        regcode: z.union([z.number(), z.string()]),
        registered: z.string().nullish(),
        terminated: z.string().nullish(),
        closed: z.string().nullish(),
      })
    ),
  }),
});

/**
 * The statement for these ids. Only 11-digit ids can reach it: anything else
 * is dropped here, whatever the caller checked (the datastore takes the whole
 * statement as text, so nothing else may be put in it).
 */
export const registerSql = ({ ids }: { ids: string[] }): string | null => {
  const valid = ids.filter((id) => LATVIAN_ID_PATTERN.test(id));
  if (valid.length === 0) return null;
  return `SELECT regcode,registered,terminated,closed FROM "${REGISTER_RESOURCE_ID}" WHERE regcode IN (${valid.join(',')})`;
};

/** `1991-07-04T00:00:00` as `1991-07-04`. */
const toDay = (value: string | null | undefined): string | null =>
  value ? value.slice(0, 10) : null;

/** The register writes one space for a company that is still active. */
const toReason = (value: string | null | undefined): string | null => {
  const reason = value?.trim();
  return reason ? reason : null;
};

const toEntry = (record: z.infer<typeof responseSchema>['result']['records'][number]) => {
  const entry: RegisterEntry = {
    companyId: String(record.regcode).padStart(11, '0'),
    registered: toDay(record.registered),
    terminated: toDay(record.terminated),
    closed: toReason(record.closed),
  };
  return entry;
};

/** One query for the ids; the ones the register does not hold are missing from the answer. */
const lookup: Register['lookup'] = async ({ ids }) => {
  const statement = registerSql({ ids });
  if (statement === null) return [];
  const url = `${REGISTER_SQL_URL}?${new URLSearchParams({ sql: statement })}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(REGISTER_TIMEOUT_MS) });
  if (!response.ok) throw new Error(`The register answered HTTP ${response.status}`);
  return responseSchema.parse(await response.json()).result.records.map(toEntry);
};

export const datastoreRegister: Register = { lookup };
