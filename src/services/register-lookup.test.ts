import { afterEach, describe, expect, it, vi } from 'vitest';
import { datastoreRegister, registerSql } from '@/services/register-lookup';

const RESOURCE = '25e80bf3-f107-4ab4-89ef-251b5b9374e9';

afterEach(() => vi.unstubAllGlobals());

const stubFetch = ({ body, status = 200 }: { body: unknown; status?: number }) => {
  const fetchMock = vi.fn<typeof fetch>(() => Promise.resolve(Response.json(body, { status })));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

describe('registerSql', () => {
  it('asks for the four columns of the ids, as numbers, in the one resource', () => {
    expect(registerSql({ ids: ['40003009497', '40103754794'] })).toBe(
      `SELECT regcode,registered,terminated,closed FROM "${RESOURCE}" WHERE regcode IN (40003009497,40103754794)`
    );
  });

  it('lets only ids of exactly 11 digits into the statement', () => {
    const sql = registerSql({
      ids: [
        '40003009497',
        '1); DROP TABLE x; --',
        "40003009497' OR '1'='1",
        '4000300949',
        '400030094970',
        ' 40003009497',
        '40003009497\n',
        '4000300949a',
        '',
        'DE342540558',
      ],
    });
    expect(sql).toMatch(/WHERE regcode IN \(40003009497\)$/);
    expect(sql).not.toMatch(/DROP|OR|DE34/);
  });

  it('makes no statement when no id is valid', () => {
    expect(registerSql({ ids: ['x', '1'] })).toBeNull();
  });
});

describe('lookup', () => {
  it('sends the statement to the datastore and reads dates and the closing reason', async () => {
    const fetchMock = stubFetch({
      body: {
        success: true,
        result: {
          records: [
            {
              regcode: 40003009497,
              registered: '1991-07-04T00:00:00',
              terminated: '2004-08-04T00:00:00',
              closed: 'L',
            },
            {
              regcode: 40103754794,
              registered: '2014-02-03T00:00:00',
              terminated: null,
              closed: ' ',
            },
          ],
        },
      },
    });
    const entries = await datastoreRegister.lookup({ ids: ['40003009497', '40103754794'] });
    expect(entries).toEqual([
      { companyId: '40003009497', registered: '1991-07-04', terminated: '2004-08-04', closed: 'L' },
      { companyId: '40103754794', registered: '2014-02-03', terminated: null, closed: null },
    ]);
    const url = new URL(String(fetchMock.mock.calls[0]?.[0]));
    expect(url.origin + url.pathname).toBe(
      'https://data.gov.lv/dati/api/3/action/datastore_search_sql'
    );
    expect(url.searchParams.get('sql')).toContain('IN (40003009497,40103754794)');
  });

  it('makes no request for ids that are not 11 digits', async () => {
    const fetchMock = stubFetch({ body: { success: true, result: { records: [] } } });
    expect(await datastoreRegister.lookup({ ids: ['1; drop table x'] })).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('throws on an error status and on an answer that says it failed', async () => {
    stubFetch({ body: {}, status: 500 });
    await expect(datastoreRegister.lookup({ ids: ['40003009497'] })).rejects.toThrow('HTTP 500');
    stubFetch({ body: { success: false, error: { message: 'bad' } } });
    await expect(datastoreRegister.lookup({ ids: ['40003009497'] })).rejects.toThrow();
  });
});
