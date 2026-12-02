import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AwardsTable } from './awards-table';
import { en } from '@/lib/i18n/en';
import type { AwardRow, AwardSort, SortDirection } from '@/types/award';

const makeRow = (overrides: Partial<AwardRow>): AwardRow => ({
  id: 'a1',
  winnerName: 'Sabiedrība ar ierobežotu atbildību "Dzintars"',
  winnerCompanyId: '40003000001',
  winnerKind: 'company',
  registered: '2020-01-15',
  ageDays: null,
  authorityName: 'Rīgas dome',
  authorityId: '90000000001',
  buyerKind: 'public',
  price: 8200,
  framework: false,
  offers: 3,
  decided: '2026-01-20',
  eisUrl: 'https://eis.gov.lv/tender/1',
  ...overrides,
});

const renderTable = ({
  rows,
  sort = 'decided',
  direction = 'desc',
}: {
  rows: AwardRow[];
  sort?: AwardSort;
  direction?: SortDirection;
}) =>
  render(
    <AwardsTable
      text={en.awards.table}
      buyerKinds={en.awards.buyerKinds}
      externalLabel="opens in a new tab"
      locale="en"
      rows={rows}
      sort={sort}
      direction={direction}
      getSortHref={({ sort: key, direction: wanted }) =>
        `/en?order=${key}-${wanted}&authority=Riga`
      }
    />
  );

describe('AwardsTable', () => {
  it('shows one body row per award, with its cells', () => {
    renderTable({
      rows: [makeRow({}), makeRow({ id: 'a2', winnerName: 'Acme GmbH', winnerKind: 'foreign' })],
    });
    const rows = screen.getAllByRole('row');
    // the header row and two body rows
    expect(rows).toHaveLength(3);
    expect(within(rows[1] as HTMLElement).getByText('SIA "Dzintars"')).toBeTruthy();
    expect(within(rows[2] as HTMLElement).getByText('Acme GmbH')).toBeTruthy();
  });

  it('makes each sortable header a link that keeps the filters', () => {
    renderTable({ rows: [makeRow({})] });
    const link = screen.getByRole('link', { name: en.awards.table.price });
    expect(link.getAttribute('href')).toContain('authority=Riga');
    expect(link.getAttribute('href')).toContain('order=price-desc');
  });

  it('offers the opposite direction on the column it is sorted by', () => {
    renderTable({ rows: [makeRow({})], sort: 'decided', direction: 'desc' });
    const link = screen.getByRole('link', { name: en.awards.table.decided });
    expect(link.getAttribute('href')).toContain('order=decided-asc');
  });

  it('shows a dash for a missing count of bidders and a missing decision date', () => {
    renderTable({ rows: [makeRow({ offers: null, decided: null })] });
    const body = screen.getAllByRole('row')[1] as HTMLElement;
    expect(within(body).getAllByText('—').length).toBeGreaterThanOrEqual(2);
  });
});
