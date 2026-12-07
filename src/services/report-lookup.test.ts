import { afterEach, describe, expect, it, vi } from 'vitest';
import { datastoreReports, reportsSql } from '@/services/report-lookup';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const stubFetch = ({ body, status = 200 }: { body: unknown; status?: number }) => {
  const fetchMock = vi.fn<typeof fetch>(() => Promise.resolve(Response.json(body, { status })));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

describe('reportsSql', () => {
  it('joins the three tables on the statement and asks for the own reports since 2020 only', () => {
    const sql = reportsSql({ ids: ['40000000001', '40000000002'] }) ?? '';
    expect(sql).toContain('FROM "27fcc5ec-c63b-4bfd-bb08-01f073a52d04" f');
    expect(sql).toContain(
      'LEFT JOIN "d5fd17ef-d32e-40cb-8399-82b780095af0" i ON i.statement_id = f.id'
    );
    expect(sql).toContain(
      'LEFT JOIN "50ef4f26-f410-4007-b296-22043ca3dc43" b ON b.statement_id = f.id'
    );
    expect(sql).toContain('WHERE f.legal_entity_registration_number IN (40000000001,40000000002)');
    expect(sql).toContain("AND f.source_type = 'UGP' AND f.year_ended_on >= '2020-01-01'");
    expect(sql).toContain('i.net_turnover, i.net_income, b.equity');
  });

  it('lets only ids of exactly 11 digits into the statement', () => {
    const sql = reportsSql({
      ids: [
        '40000000001',
        '1); DROP TABLE x; --',
        "40000000001' OR '1'='1",
        '4000000000',
        '400000000010',
        ' 40000000001',
        '40000000001\n',
        '4000000000a',
        '',
        'DE342540558',
      ],
    });
    expect(sql).toContain('IN (40000000001) AND');
    expect(sql).not.toMatch(/DROP|'1'='1|DE34/);
  });

  it('makes no statement when no id is valid', () => {
    expect(reportsSql({ ids: ['x', '1'] })).toBeNull();
  });
});

describe('lookup', () => {
  const record = (overrides: Record<string, unknown>) => ({
    regcode: 40000000001,
    id: 11,
    year_started_on: '2024-01-01T00:00:00',
    year_ended_on: '2024-12-31T00:00:00',
    employees: 3,
    rounded_to_nearest: 'THOUSANDS',
    currency: 'EUR',
    created_at: '2025-05-01T08:00:00',
    net_turnover: 250,
    net_income: 10,
    equity: 40,
    ...overrides,
  });

  it('sends the statement to the datastore and reads the reports, scaled', async () => {
    const fetchMock = stubFetch({
      body: { success: true, result: { records: [record({})] } },
    });
    expect(await datastoreReports.lookup({ ids: ['40000000001', '40000000002'] })).toEqual([
      {
        companyId: '40000000001',
        periodEnd: '2024-12-31',
        periodStart: '2024-01-01',
        turnover: 250_000,
        profit: 10_000,
        equity: 40_000,
        employees: 3,
        statementId: 11,
        filed: '2025-05-01',
      },
    ]);
    const url = new URL(String(fetchMock.mock.calls[0]?.[0]));
    expect(url.origin + url.pathname).toBe(
      'https://data.gov.lv/dati/api/3/action/datastore_search_sql'
    );
    expect(url.searchParams.get('sql')).toContain('IN (40000000001,40000000002)');
  });

  it('leaves out a statement it cannot read, says how many in the log, and keeps the rest', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    stubFetch({
      body: {
        success: true,
        result: { records: [record({}), record({ id: 12, currency: 'USD' })] },
      },
    });
    const reports = await datastoreReports.lookup({ ids: ['40000000001'] });
    expect(reports.map((report) => report.statementId)).toEqual([11]);
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      '1 annual report statement(s) left out, unreadable'
    );
  });

  it('answers no reports for companies with none: an empty answer is not an error', async () => {
    stubFetch({ body: { success: true, result: { records: [] } } });
    expect(await datastoreReports.lookup({ ids: ['40000000001'] })).toEqual([]);
  });

  it('throws on an answer the datastore says is cut, so that nothing of it is saved', async () => {
    stubFetch({
      body: { success: true, result: { records: [record({})], records_truncated: true } },
    });
    await expect(datastoreReports.lookup({ ids: ['40000000001'] })).rejects.toThrow(
      /cut|truncated/i
    );
  });

  it('makes no request for ids that are not 11 digits', async () => {
    const fetchMock = stubFetch({ body: { success: true, result: { records: [] } } });
    expect(await datastoreReports.lookup({ ids: ['1; drop table x'] })).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('throws on an error status and on an answer that says it failed', async () => {
    stubFetch({ body: {}, status: 502 });
    await expect(datastoreReports.lookup({ ids: ['40000000001'] })).rejects.toThrow('HTTP 502');
    stubFetch({ body: { success: false, error: { message: 'bad' } } });
    await expect(datastoreReports.lookup({ ids: ['40000000001'] })).rejects.toThrow();
  });
});
