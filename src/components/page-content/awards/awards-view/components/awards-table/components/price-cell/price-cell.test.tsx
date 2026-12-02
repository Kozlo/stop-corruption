import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PriceCell } from './price-cell';
import { en } from '@/lib/i18n/en';
import { makeAwardRow } from '@/test-support/award-row';

const text = en.awards.table;

describe('PriceCell', () => {
  it('writes whole euros in the language of the page', () => {
    const { container } = render(<PriceCell row={makeAwardRow()} locale="en" text={text} />);
    expect(container.textContent).toContain('8,200');
    expect(container.textContent).toContain('€');
    expect(container.textContent).not.toContain(text.framework);
  });

  it('shows a dash when there is no price', () => {
    const { container } = render(
      <PriceCell row={makeAwardRow({ price: null })} locale="en" text={text} />
    );
    expect(container.textContent).toBe('—');
  });

  it('says so below the price of a framework agreement', () => {
    const { container } = render(
      <PriceCell row={makeAwardRow({ framework: true })} locale="en" text={text} />
    );
    expect(container.textContent).toContain(text.framework);
  });
});
