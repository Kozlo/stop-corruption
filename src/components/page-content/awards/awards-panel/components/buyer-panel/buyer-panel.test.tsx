import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BuyerPanel } from './buyer-panel';
import { en } from '@/lib/i18n/en';
import { ru } from '@/lib/i18n/ru';
import type { BuyerFacts } from '@/types/award';

const text = en.awards.panel.buyer;

const FACTS: BuyerFacts = {
  authorityId: '90000000001',
  name: 'Parauga pašvaldība',
  contracts: 12,
  winners: 7,
  withOffers: 8,
  singleOffer: 3,
};

const view = ({ facts = FACTS, locale = 'en' }: { facts?: BuyerFacts; locale?: string }) =>
  render(
    <BuyerPanel
      facts={facts}
      locale={locale}
      text={locale === 'ru' ? ru.awards.panel.buyer : text}
    />
  ).container;

describe('BuyerPanel', () => {
  it('shows the name, the number, the counts and the share of contracts with one tender', () => {
    const container = view({});
    expect(container.querySelector('h2')?.textContent).toBe('Parauga pašvaldība');
    const shown = container.textContent ?? '';
    expect(shown).toContain('90000000001');
    expect(shown).toMatch(/Contracts in the list.*12/);
    expect(shown).toMatch(/Different winners.*7/);
    expect(shown).toContain('38%, 3 of 8');
  });

  it('says on the panel that the share is counted over competitions, and what is left out', () => {
    const shown = view({}).textContent;
    expect(shown).toContain('Competitions with one tender');
    expect(shown).toContain('counted over competitions that are not framework agreements');
    expect(shown).toContain('Direct awards, framework agreements');
    expect(shown).not.toContain('every kind of procedure');
  });

  it('says so with no share, and still says what is counted and left out, when no competition is counted', () => {
    // A project-funded buyer, one with only direct awards or frameworks, or rows not read again yet.
    const container = view({ facts: { ...FACTS, withOffers: 0, singleOffer: 0 } });
    expect(container.textContent).toContain(text.oneTenderNone);
    expect(container.textContent).toContain(text.oneTenderNote);
    expect(container.textContent).toContain('Direct awards, framework agreements');
    expect(container.textContent).not.toContain('NaN');
  });

  it('uses the number as the title when the name is unknown', () => {
    expect(view({ facts: { ...FACTS, name: null } }).querySelector('h2')?.textContent).toBe(
      '90000000001'
    );
  });

  it('says the list holds no contracts for a number that never bought, and nothing else', () => {
    const container = view({
      facts: { ...FACTS, name: null, contracts: 0, winners: 0, withOffers: 0, singleOffer: 0 },
    });
    expect(container.textContent).toBe(
      '90000000001The list holds no contracts for number 90000000001.'
    );
  });

  it('is written in Russian for a Russian page', () => {
    expect(view({ locale: 'ru' }).textContent).toContain(ru.awards.panel.buyer.oneTender);
  });
});
