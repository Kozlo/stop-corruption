import { describe, expect, it } from 'vitest';
import { entityHeading } from './entity-heading';
import type { BuyerFacts, WinnerFacts } from '@/types/award';

const text = {
  company: 'Company',
  buyer: 'Buyer',
  between: '{winner} and {buyer}',
  betweenDescription: 'Between',
};

const winner: WinnerFacts = {
  companyId: '40000000001',
  name: 'Sabiedrība ar ierobežotu atbildību "Alfa"',
  registered: null,
  terminated: null,
  reports: [],
  contracts: 2,
  buyers: 1,
};

const buyer: BuyerFacts = {
  authorityId: '90000000001',
  name: null,
  contracts: 2,
  winners: 1,
  withOffers: 0,
  singleOffer: 0,
  topWinners: [],
};

describe('entityHeading', () => {
  it('keeps the list’s own title when neither is asked for', () => {
    expect(entityHeading({ winner: null, buyer: null, text })).toBeNull();
  });

  it('titles the page with the company’s name, its legal form shortened', () => {
    expect(entityHeading({ winner, buyer: null, text })).toEqual({
      title: 'SIA "Alfa"',
      description: 'Company',
    });
  });

  it('falls back to the number when the list holds no name', () => {
    expect(entityHeading({ winner: null, buyer, text })?.title).toBe('90000000001');
  });

  it('names both when both are asked for', () => {
    expect(entityHeading({ winner, buyer, text })).toEqual({
      title: 'SIA "Alfa" and 90000000001',
      description: 'Between',
    });
  });
});
