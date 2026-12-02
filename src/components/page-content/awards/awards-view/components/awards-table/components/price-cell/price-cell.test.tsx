import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PriceCell } from './price-cell';
import { en } from '@/lib/i18n/en';
import type { AwardRow } from '@/types/award';

const text = en.awards.table;

const makeRow = (overrides: Partial<AwardRow>): AwardRow => ({
  id: 'a1',
  winnerName: null,
  winnerCompanyId: null,
  winnerKind: 'company',
  registered: null,
  ageDays: null,
  authorityName: null,
  authorityId: null,
  buyerKind: 'public',
  price: 8200,
  framework: false,
  offers: null,
  decided: null,
  eisUrl: null,
  ...overrides,
});

describe('PriceCell', () => {
  it('writes whole euros in the language of the page', () => {
    const { container } = render(<PriceCell row={makeRow({})} locale="en" text={text} />);
    expect(container.textContent).toContain('8,200');
    expect(container.textContent).toContain('€');
    expect(container.textContent).not.toContain(text.framework);
  });

  it('shows a dash when there is no price', () => {
    const { container } = render(
      <PriceCell row={makeRow({ price: null })} locale="en" text={text} />
    );
    expect(container.textContent).toBe('—');
  });

  it('says so below the price of a framework agreement', () => {
    const { container } = render(
      <PriceCell row={makeRow({ framework: true })} locale="en" text={text} />
    );
    expect(container.textContent).toContain(text.framework);
  });
});
