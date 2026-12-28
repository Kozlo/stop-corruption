import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AwardsView } from './awards-view';
import { en } from '@/lib/i18n/en';
import { makeAwardRow } from '@/test-support/award-row';
import type { AwardRow, AwardsPage, AwardsQuery } from '@/types/award';
import type { EntityHeading } from '@/utils/entity-heading';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

const query: AwardsQuery = {
  authority: '',
  winner: 'Paraugs',
  sort: 'decided',
  direction: 'desc',
  page: 1,
};

const makeRow = (id: string): AwardRow => makeAwardRow({ id, winnerName: `Winner ${id}` });

const cpvNames = { '45000000': 'Construction work' };

const renderView = ({
  result,
  importedDay = '2026-12-01',
  panel = null,
  entity = null,
  withQuery = query,
}: {
  result: AwardsPage;
  importedDay?: string | null;
  panel?: ReactNode;
  entity?: EntityHeading | null;
  withQuery?: AwardsQuery;
}) =>
  render(
    <AwardsView
      locale="en"
      text={en.awards}
      views={en.views}
      download={en.download}
      cpvNames={cpvNames}
      externalLabel="opens in a new tab"
      query={withQuery}
      result={result}
      importedDay={importedDay}
      today="2026-12-02"
      entity={entity}
      panel={panel}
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

  it('explains a ready-made view when the filters are exactly its own, and links to its part of the views page', () => {
    renderView({
      result: page({ rows: [makeRow('a')] }),
      withQuery: { ...query, winner: '', limit: true },
    });
    expect(screen.getByRole('note').textContent).toContain(en.views.items.limit.title);
    expect(screen.getByRole('link', { name: en.views.aboutLink }).getAttribute('href')).toBe(
      '/en/flags#limit'
    );
  });

  it('offers the ready-made views, each with its own address, when the filters are no view', () => {
    renderView({ result: page({ rows: [makeRow('a')] }) });
    expect(screen.queryByRole('note')).toBeNull();
    expect(
      screen.getByRole('link', { name: en.views.items['young-single'].short }).getAttribute('href')
    ).toBe('/en/contracts?age=1y&single=1');
    expect(
      screen.getByRole('link', { name: en.views.items.turnover.short }).getAttribute('href')
    ).toBe('/en/contracts?share=whole&sort=share');
  });

  it('uses the singular for one contract', () => {
    renderView({ result: page({ rows: [makeRow('a')] }) });
    expect(screen.getByText('1 contract')).toBeTruthy();
  });

  it('shows the empty state, with a link back to the unfiltered page, when nothing matches', () => {
    renderView({ result: page({ rows: [] }) });
    expect(screen.getByText(en.awards.empty.title)).toBeTruthy();
    const links = screen.getAllByRole('link', { name: en.awards.filters.clear });
    expect(links.some((link) => link.getAttribute('href') === '/en/contracts')).toBe(true);
  });

  it('shows page links only when there is more than one page, and they keep the filter', () => {
    renderView({ result: page({ rows: [makeRow('a')], pageCount: 3 }) });
    const next = screen.getByRole('link', { name: en.awards.pagination.next });
    expect(next.getAttribute('href')).toContain('winner=Paraugs');
    expect(next.getAttribute('href')).toContain('page=2');
  });

  it('has no page links when there is one page', () => {
    renderView({ result: page({ rows: [makeRow('a')] }) });
    expect(screen.queryByRole('navigation', { name: en.awards.pagination.label })).toBeNull();
    expect(screen.queryByRole('link', { name: en.awards.pagination.next })).toBeNull();
  });

  it('puts the filters in the form and keeps them in the sort links of the table', () => {
    renderView({ result: page({ rows: [makeRow('a')] }) });
    expect((screen.getByLabelText(en.awards.filters.winner) as HTMLInputElement).value).toBe(
      'Paraugs'
    );
    const link = screen.getByRole('link', { name: en.awards.table.price });
    expect(link.getAttribute('href')).toContain('winner=Paraugs');
  });

  it('titles the page with the company, with a way back to every contract, and shows its panel', () => {
    renderView({
      result: page({ rows: [makeRow('a')] }),
      panel: <p>the panel</p>,
      entity: { title: 'SIA "Alfa"', description: 'The company' },
      withQuery: { ...query, winnerId: '40000000001' },
    });
    expect(screen.getByRole('heading', { level: 1, name: 'SIA "Alfa"' })).toBeTruthy();
    expect(screen.getByRole('link', { name: en.awards.entity.all }).getAttribute('href')).toBe(
      '/en/contracts'
    );
    expect(screen.getByText('the panel')).toBeTruthy();
  });

  it('shows the panel above the rows, and keeps the winner and the buyer in the form, the sort links and the page links', () => {
    const { container } = renderView({
      result: page({ rows: [makeRow('a')], pageCount: 2 }),
      panel: <p>the panel</p>,
      entity: { title: 'Both', description: 'Between' },
      withQuery: { ...query, winnerId: '40000000001', authorityId: '90000000001' },
    });
    const text = container.textContent ?? '';
    expect(text.indexOf('the panel')).toBeGreaterThan(-1);
    expect(text.indexOf('the panel')).toBeLessThan(text.indexOf(en.awards.table.price));
    const hidden = (name: string) =>
      container.querySelector<HTMLInputElement>(`input[type="hidden"][name="${name}"]`)?.value;
    expect(hidden('winnerId')).toBe('40000000001');
    expect(hidden('authorityId')).toBe('90000000001');
    const sort = screen.getByRole('link', { name: en.awards.table.price }).getAttribute('href');
    expect(sort).toContain('winnerId=40000000001');
    expect(sort).toContain('authorityId=90000000001');
    const next = screen.getByRole('link', { name: en.awards.pagination.next });
    expect(next.getAttribute('href')).toContain('winnerId=40000000001');
  });

  it('leaves the ready-made views out of one buyer’s page, folds the filter, and Clear keeps the buyer', () => {
    const entity = { title: 'Buyer', description: 'One' };
    const withQuery = { ...query, winner: '', authorityId: '90000000001' };
    renderView({ result: page({ rows: [makeRow('a')] }), entity, withQuery });
    expect(screen.queryByRole('navigation', { name: en.views.title })).toBeNull();
    const fold = screen.getByRole('button', { name: en.awards.filters.fold });
    expect(fold.getAttribute('aria-expanded')).toBe('false');
    expect(screen.getByText(en.awards.filters.clear).closest('a')?.getAttribute('href')).toBe(
      '/en/contracts?authorityId=90000000001'
    );
  });

  it('leads from a company with no contracts to all of them, where Clear would lead nowhere', () => {
    const entity = { title: '40999999999', description: 'One' };
    const withQuery = { ...query, winner: '', winnerId: '40999999999' };
    renderView({ result: page({ rows: [] }), entity, withQuery });
    const links = screen.getAllByRole('link', { name: en.awards.entity.all });
    // The one above the title and the one in the empty list.
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/en/contracts',
      '/en/contracts',
    ]);
    expect(screen.queryByText(en.awards.empty.description)).toBeNull();
  });

  it('opens the folded filter, and counts, when a filter is set', () => {
    const entity = { title: 'Buyer', description: 'One' };
    const withQuery = { ...query, authorityId: '90000000001' };
    renderView({ result: page({ rows: [makeRow('a')] }), entity, withQuery });
    const fold = screen.getByRole('button', { name: `${en.awards.filters.fold} (1)` });
    expect(fold.getAttribute('aria-expanded')).toBe('true');
  });

  it('has no hidden ids when none is set, and "Clear" goes to the list with none', () => {
    const { container } = renderView({ result: page({ rows: [makeRow('a')] }) });
    expect(container.querySelector('input[type="hidden"]')).toBeNull();
    expect(screen.getByRole('link', { name: en.awards.filters.clear }).getAttribute('href')).toBe(
      '/en/contracts'
    );
  });

  it('warns when the data was never imported', () => {
    renderView({ result: page({ rows: [makeRow('a')] }), importedDay: null });
    expect(screen.getByText(en.awards.freshness.none)).toBeTruthy();
  });

  it('links the CSV download and the feed with the filters and the language', () => {
    renderView({
      result: page({ rows: [makeRow('a')] }),
      withQuery: { ...query, winner: '', single: true, sort: 'price', direction: 'asc' },
    });
    expect(screen.getByRole('link', { name: 'Download CSV' }).getAttribute('href')).toBe(
      '/api/awards/csv?single=1&sort=price&direction=asc&lang=en'
    );
    // The feed is always newest first, so its address has no order.
    expect(screen.getByRole('link', { name: 'Follow with RSS' }).getAttribute('href')).toBe(
      '/api/awards/feed?single=1&lang=en'
    );
  });
});
