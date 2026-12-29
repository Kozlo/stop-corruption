import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AwardsTable } from './awards-table';
import { en } from '@/lib/i18n/en';
import { makeAwardRow } from '@/test-support/award-row';
import type { AwardRow, AwardSort, SortDirection } from '@/types/award';

const cpvNames = { '30000000': 'Office machines', '30192000': 'Office supplies' };

const renderTable = ({
  rows,
  sort = 'decided',
  direction = 'desc',
  hidden,
}: {
  rows: AwardRow[];
  sort?: AwardSort;
  direction?: SortDirection;
  hidden?: Array<'winner' | 'authority'>;
}) =>
  render(
    <AwardsTable
      text={en.awards.table}
      buyerKinds={en.awards.buyerKinds}
      cpvNames={cpvNames}
      externalLabel="opens in a new tab"
      locale="en"
      rows={rows}
      sort={sort}
      direction={direction}
      hidden={hidden}
      getSortHref={({ sort: key, direction: wanted }) =>
        `/en?order=${key}-${wanted}&authority=Paraugs`
      }
    />
  );

describe('AwardsTable', () => {
  it('shows one body row per award, with its cells', () => {
    renderTable({
      rows: [
        makeAwardRow(),
        makeAwardRow({ id: 'a2', winnerName: 'Parauga GmbH', winnerKind: 'foreign' }),
      ],
    });
    const rows = screen.getAllByRole('row');
    // the header row and two body rows
    expect(rows).toHaveLength(3);
    expect(within(rows[1] as HTMLElement).getByText('SIA "Paraugs"')).toBeTruthy();
    expect(within(rows[2] as HTMLElement).getByText('Parauga GmbH')).toBeTruthy();
  });

  it('says under the buyer what was bought, and nothing where the notice does not', () => {
    renderTable({
      rows: [makeAwardRow({ cpv: '30192000-1' }), makeAwardRow({ id: 'a2', cpv: null })],
    });
    const [head, first, second] = screen.getAllByRole('row') as HTMLElement[];
    expect(within(first as HTMLElement).getByText('Procurement: Office supplies')).toBeTruthy();
    expect(within(second as HTMLElement).queryByText(/Procurement/)).toBeNull();
    expect(within(head as HTMLElement).queryByText(en.awards.table.cpv)).toBeNull();
  });

  it('gives what was bought its own column where the buyer’s is left out', () => {
    renderTable({
      rows: [makeAwardRow({ title: 'Papīra piegāde', cpv: '30192000-1' })],
      hidden: ['authority'],
    });
    expect(screen.getByRole('columnheader', { name: en.awards.table.cpv })).toBeTruthy();
    expect(
      screen.getByRole('cell', { name: /^Papīra piegāde\s*Procurement: Office supplies$/ })
    ).toBeTruthy();
  });

  it('says under the buyer what the contract is for, then the kind of thing', () => {
    const { container } = renderTable({
      rows: [
        makeAwardRow({ title: 'Papīra piegāde', cpv: '30192000-1' }),
        makeAwardRow({ id: 'a2', title: 'Papīra piegāde' }),
        makeAwardRow({ id: 'a3', cpv: '30192000-1' }),
        makeAwardRow({ id: 'a4' }),
      ],
    });
    const buyers = [...container.querySelectorAll('tbody tr')].map(
      (row) => row.children[1]?.textContent
    );
    expect(buyers).toEqual([
      'Parauga pašvaldībaPapīra piegādeProcurement: Office supplies',
      'Parauga pašvaldībaPapīra piegāde',
      'Parauga pašvaldībaProcurement: Office supplies',
      'Parauga pašvaldība',
    ]);
  });

  it('puts the buyer, the winner, the price and the tender link of an award in its row', () => {
    renderTable({ rows: [makeAwardRow()] });
    const row = screen.getAllByRole('row')[1] as HTMLElement;
    expect(within(row).getByText('SIA "Paraugs"')).toBeTruthy();
    expect(within(row).getByText('Parauga pašvaldība')).toBeTruthy();
    expect(within(row).getByText(/8,200/)).toBeTruthy();
    const hrefs = within(row)
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'));
    // The winner's and the buyer's contracts, then the tender in the EIS.
    expect(hrefs).toEqual([
      '/en/contracts?winnerId=40003000001',
      '/en/contracts?authorityId=90000000001',
      'https://eis.example/tender/1',
    ]);
  });

  it('reads a contract in order, with its marks in their own column before the date', () => {
    const { container } = renderTable({ rows: [makeAwardRow({ oneTender: true, offers: 1 })] });
    const headers = [...container.querySelectorAll('thead th')].map((cell) => cell.textContent);
    expect(headers.map((header) => header?.replace(/[↑↓↕]/g, '').trim())).toEqual([
      en.awards.table.winner,
      en.awards.table.authority,
      en.awards.table.price,
      en.awards.table.offers,
      en.awards.table.marks,
      en.awards.table.decided,
    ]);
    const cells = container.querySelectorAll('tbody tr > *');
    expect(cells[4]?.textContent).toBe(
      `${en.awards.table.oneTender}${en.awards.table.oneTenderRest}`
    );
  });

  it('makes each sortable header a link that keeps the filters', () => {
    renderTable({ rows: [makeAwardRow()] });
    const link = screen.getByRole('link', { name: en.awards.table.price });
    expect(link.getAttribute('href')).toContain('authority=Paraugs');
    expect(link.getAttribute('href')).toContain('order=price-desc');
  });

  it('offers the opposite direction on the column it is sorted by', () => {
    renderTable({ rows: [makeAwardRow()], sort: 'decided', direction: 'desc' });
    const link = screen.getByRole('link', { name: en.awards.table.decided });
    expect(link.getAttribute('href')).toContain('order=decided-asc');
  });

  it('shows a dash for a missing count of bidders and a missing decision date', () => {
    renderTable({ rows: [makeAwardRow({ offers: null, decided: null })] });
    const body = screen.getAllByRole('row')[1] as HTMLElement;
    expect(within(body).getAllByText('—').length).toBeGreaterThanOrEqual(2);
  });

  it('leaves out the winner on a company’s page, and heads each row with the buyer', () => {
    const { container } = renderTable({ rows: [makeAwardRow({ id: 'a' })], hidden: ['winner'] });
    const headers = [...container.querySelectorAll('thead th')].map((cell) => cell.textContent);
    expect(headers.some((header) => header?.startsWith(en.awards.table.winner))).toBe(false);
    expect(container.querySelector('tbody th')?.textContent).toContain(
      makeAwardRow({ id: 'a' }).authorityName ?? ''
    );
  });
});
