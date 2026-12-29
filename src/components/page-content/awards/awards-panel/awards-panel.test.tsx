import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AwardsPanel } from './awards-panel';
import { en } from '@/lib/i18n/en';
import type { BuyerFacts, WinnerFacts } from '@/types/award';

const winner: WinnerFacts = {
  companyId: '40000000001',
  name: 'Paraugs SIA',
  registered: null,
  terminated: null,
  reports: [],
  contracts: 1,
  buyers: 1,
};
const buyer: BuyerFacts = {
  authorityId: '90000000001',
  name: 'Parauga pašvaldība',
  contracts: 1,
  winners: 1,
  withOffers: 0,
  singleOffer: 0,
  topWinners: [],
};

const view = (props: { winner: WinnerFacts | null; buyer: BuyerFacts | null }) =>
  render(
    <AwardsPanel
      {...props}
      locale="en"
      text={en.awards.panel}
      reportMonths={en.awards.table.reportMonths}
    />
  ).container;

describe('AwardsPanel', () => {
  it('shows nothing when neither a winner nor a buyer is asked for', () => {
    expect(view({ winner: null, buyer: null }).innerHTML).toBe('');
  });

  it('heads one card "At a glance", and two side by side by their names', () => {
    const headings = (container: HTMLElement) =>
      [...container.querySelectorAll('h2')].map((heading) => heading.textContent);
    expect(headings(view({ winner, buyer: null }))).toEqual([en.awards.panel.factsTitle]);
    expect(headings(view({ winner: null, buyer }))).toEqual([en.awards.panel.factsTitle]);
    expect(headings(view({ winner, buyer }))).toEqual(['Paraugs SIA', 'Parauga pašvaldība']);
  });
});
