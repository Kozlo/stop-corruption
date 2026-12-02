import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AwardsView } from './awards-view';
import { en } from '@/lib/i18n/en';
import type { AwardRow, AwardsPage, AwardsQuery } from '@/types/award';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

const query: AwardsQuery = {
  authority: '',
  winner: 'Dzintars',
  sort: 'decided',
  direction: 'desc',
  page: 1,
};

const makeRow = (id: string): AwardRow => ({
  id,
  winnerName: `Winner ${id}`,
  winnerCompanyId: '40003000001',
  winnerKind: 'company',
  registered: '2020-01-15',
  ageDays: null,
  authorityName: 'Rīgas dome',
  authorityId: null,
  buyerKind: 'public',
  price: 8200,
  framework: false,
  offers: 3,
  decided: '2026-01-20',
  eisUrl: null,
});

const renderView = ({
  result,
  importedDay = '2026-12-01',
}: {
  result: AwardsPage;
  importedDay?: string | null;
}) =>
  render(
    <AwardsView
      locale="en"
      text={en.awards}
      externalLabel="opens in a new tab"
      query={query}
      result={result}
      importedDay={importedDay}
      today="2026-12-02"
    />
  );

const page = ({ rows, pageCount = 1 }: { rows: AwardRow[]; pageCount?: number }): AwardsPage => ({
  rows,
  total: rows.length,
  page: 1,
  pageCount,
  pageSize: 25,
});

describe('AwardsView', () => {
  it('shows the title, the count in words, the rows and the freshness line', () => {
    renderView({ result: page({ rows: [makeRow('a'), makeRow('b')] }) });
    expect(screen.getByRole('heading', { name: en.awards.title })).toBeTruthy();
    expect(screen.getByText('2 contracts')).toBeTruthy();
    expect(screen.getByText('Winner a')).toBeTruthy();
    expect(screen.getByText('Winner b')).toBeTruthy();
    expect(screen.getByText('Data up to 01/12/2026')).toBeTruthy();
  });

  it('uses the singular for one contract', () => {
    renderView({ result: page({ rows: [makeRow('a')] }) });
    expect(screen.getByText('1 contract')).toBeTruthy();
  });

  it('shows the empty state, with a link back to the unfiltered page, when nothing matches', () => {
    renderView({ result: page({ rows: [] }) });
    expect(screen.getByText(en.awards.empty.title)).toBeTruthy();
    const links = screen.getAllByRole('link', { name: en.awards.filters.clear });
    expect(links.some((link) => link.getAttribute('href') === '/en')).toBe(true);
  });

  it('shows page links only when there is more than one page, and they keep the filter', () => {
    renderView({ result: page({ rows: [makeRow('a')], pageCount: 3 }) });
    const next = screen.getByRole('link', { name: en.awards.pagination.next });
    expect(next.getAttribute('href')).toContain('winner=Dzintars');
    expect(next.getAttribute('href')).toContain('page=2');
  });

  it('shows no page links for a single page', () => {
    renderView({ result: page({ rows: [makeRow('a')] }) });
    expect(screen.queryByRole('link', { name: en.awards.pagination.next })).toBeNull();
  });

  it('puts the filters in the form and keeps them in the sort links of the table', () => {
    renderView({ result: page({ rows: [makeRow('a')] }) });
    expect((screen.getByLabelText(en.awards.filters.winner) as HTMLInputElement).value).toBe(
      'Dzintars'
    );
    const link = screen.getByRole('link', { name: en.awards.table.price });
    expect(link.getAttribute('href')).toContain('winner=Dzintars');
  });

  it('warns when the data was never imported', () => {
    renderView({ result: page({ rows: [makeRow('a')] }), importedDay: null });
    expect(screen.getByText(en.awards.freshness.none)).toBeTruthy();
  });
});
