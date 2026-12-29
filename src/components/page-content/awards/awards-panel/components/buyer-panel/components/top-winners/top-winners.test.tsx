import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TopWinners } from './top-winners';
import { en } from '@/lib/i18n/en';
import type { TopWinner } from '@/types/award';

const text = en.awards.panel.buyer.top;

const view = (winners: TopWinner[]) =>
  render(<TopWinners authorityId="90000000001" winners={winners} locale="en" text={text} />)
    .container;

describe('TopWinners', () => {
  it('names each company with its number of contracts, and links to the contracts of the two', () => {
    view([
      {
        companyId: '40000000001',
        name: 'Sabiedrība ar ierobežotu atbildību "Paraugs"',
        contracts: 1200,
      },
      { companyId: null, name: 'Parauga GmbH', contracts: 2 },
    ]);
    expect(screen.getByRole('table', { name: text.title })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'SIA "Paraugs"' }).getAttribute('href')).toBe(
      '/en/contracts?winnerId=40000000001&authorityId=90000000001'
    );
    expect(screen.getAllByRole('cell').map((cell) => cell.textContent)).toEqual(['1,200', '2']);
    // No Latvian number, so there is no list of the two to go to.
    expect(screen.getByText('Parauga GmbH').closest('a')).toBeNull();
  });

  it('shows the number of a company whose name the list does not hold', () => {
    view([{ companyId: '40000000001', name: null, contracts: 2 }]);
    expect(screen.getByRole('link', { name: '40000000001' })).toBeTruthy();
  });

  it('is not there when no company won twice', () => {
    expect(view([]).innerHTML).toBe('');
  });
});
