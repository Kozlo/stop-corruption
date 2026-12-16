import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FigureCell } from './figure-cell';
import { en } from '@/lib/i18n/en';
import { lv } from '@/lib/i18n/lv';
import { ru } from '@/lib/i18n/ru';
import { makeAwardRow } from '@/test-support/award-row';
import type { AwardRow } from '@/types/award';
import { isLongTerm } from '@/utils/contract-term';

const text = en.awards.table;

describe('FigureCell, the price', () => {
  it('writes whole euros in the language of the page', () => {
    const { container } = render(
      <FigureCell kind="price" row={makeAwardRow()} locale="en" text={text} />
    );
    expect(container.textContent).toContain('8,200');
    expect(container.textContent).toContain('€');
    expect(container.textContent).not.toContain(text.framework);
  });

  it('shows a dash when there is no price', () => {
    const { container } = render(
      <FigureCell kind="price" row={makeAwardRow({ price: null })} locale="en" text={text} />
    );
    expect(container.textContent).toBe('—');
  });

  it('carries no mark: “at the limit” is in the column “Worth a look”', () => {
    const { container } = render(
      <FigureCell kind="price" row={makeAwardRow({ atLimit: true })} locale="en" text={text} />
    );
    expect(container.textContent).toBe('€8,200');
  });

  it('says so below the price of a framework agreement', () => {
    const { container } = render(
      <FigureCell kind="price" row={makeAwardRow({ framework: true })} locale="en" text={text} />
    );
    expect(container.textContent).toContain(text.framework);
  });
});

describe('FigureCell, the price of a contract longer than a year', () => {
  const price = ({ changes, locale = 'en' }: { changes: Partial<AwardRow>; locale?: string }) =>
    render(
      <FigureCell
        kind="price"
        row={makeAwardRow(changes)}
        locale={locale}
        text={{ en, lv, ru }[locale as 'en' | 'lv' | 'ru'].awards.table}
      />
    ).container.textContent;

  it('says how long it runs under the price, in whole years or in months', () => {
    expect(price({ changes: { termDays: 1096 } })).toContain('for 3 years');
    expect(price({ changes: { termDays: 400 } })).toContain('for 13 months');
    expect(price({ changes: { termDays: 366 + 365 } })).toContain('for 2 years');
  });

  it('says nothing for a term of a year or less, or none', () => {
    expect(price({ changes: { termDays: 380 } })).toBe('€8,200');
    expect(price({ changes: { termDays: 0 } })).toBe('€8,200');
    expect(price({ changes: { termDays: null } })).toBe('€8,200');
  });

  it('shows the term exactly when it is compared by one year’s part, and never as one year', () => {
    // From 360 to 400 days: the label shows when the term rounds to 13 months or more.
    for (let termDays = 360; termDays <= 400; termDays += 1) {
      const shown = price({ changes: { termDays } }) !== '€8,200';
      expect(shown, `${termDays} days`).toBe(Math.round(termDays / 30.4375) >= 13);
      expect(shown, `${termDays} days`).toBe(isLongTerm({ termDays }));
      expect(price({ changes: { termDays } })).not.toMatch(/for (1 year|12 months)/);
    }
  });

  it('uses the plural forms of Latvian and Russian', () => {
    expect(price({ changes: { termDays: 1096 }, locale: 'lv' })).toContain('uz 3 gadiem');
    expect(price({ changes: { termDays: 3654 }, locale: 'lv' })).toContain('uz 10 gadiem');
    expect(price({ changes: { termDays: 1096 }, locale: 'ru' })).toContain('на 3 года');
    expect(price({ changes: { termDays: 1826 }, locale: 'ru' })).toContain('на 5 лет');
  });
});

describe('FigureCell, the number of tenders', () => {
  const offers = ({ changes, locale = 'en' }: { changes: Partial<AwardRow>; locale?: string }) =>
    render(
      <FigureCell
        kind="offers"
        row={makeAwardRow(changes)}
        locale={locale}
        text={{ en, lv, ru }[locale as 'en' | 'lv' | 'ru'].awards.table}
      />
    ).container.textContent;

  it('is the bare number for an ordinary competition', () => {
    expect(offers({ changes: { offers: 3 } })).toBe('3');
  });

  it('is a dash for no number', () => {
    expect(offers({ changes: { offers: null } })).toBe('—');
  });

  it('says “without a call” under the number of a direct award, with no mark for its one tender', () => {
    expect(offers({ changes: { offers: 1, procedureKind: 'direct', oneTender: false } })).toBe(
      '1without a call'
    );
  });

  it('says the procedure is not stated for a row whose notice gives no type', () => {
    expect(offers({ changes: { offers: 2, procedureKind: 'unstated' } })).toBe(
      '2procedure not stated'
    );
  });

  it('carries no mark: one tender is in the column “Worth a look”', () => {
    expect(offers({ changes: { offers: 1, oneTender: true } })).toBe('1');
  });

  it('writes the lines in Latvian and in Russian', () => {
    expect(offers({ changes: { offers: 1, procedureKind: 'direct' }, locale: 'lv' })).toBe(
      '1bez izsludināšanas'
    );
    expect(offers({ changes: { offers: 1, procedureKind: 'unstated' }, locale: 'ru' })).toBe(
      `1${ru.awards.table.procedureUnstated}`
    );
  });
});
