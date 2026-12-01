import { drizzle } from 'drizzle-orm/neon-http';
import { describe, expect, it } from 'vitest';
import { selectLastImportedDay } from '@/services/import-status';

const db = drizzle.mock();

describe('selectLastImportedDay', () => {
  it('takes the latest day among the imported ones', () => {
    const { sql, params } = selectLastImportedDay({ db }).toSQL();
    expect(sql).toBe('select max("day") from "import_days" where "import_days"."status" = $1');
    expect(params).toEqual(['imported']);
  });
});
