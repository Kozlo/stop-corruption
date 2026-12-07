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

  it('says so below the price of a framework agreement', () => {
    const { container } = render(
      <FigureCell kind="price" row={makeAwardRow({ framework: true })} locale="en" text={text} />
    );
    expect(container.textContent).toContain(text.framework);
  });
});

const REPORTED: Partial<AwardRow> = {
  price: 50000,
  reportPeriodStart: '2025-01-01',
  reportPeriodEnd: '2025-12-31',
  turnover: 20000,
  employees: 12,
  comparable: true,
};

const cell = ({ changes = {}, locale = 'en' }: { changes?: Partial<AwardRow>; locale?: string }) =>
  render(
    <FigureCell
      kind="turnover"
      row={makeAwardRow({ ...REPORTED, ...changes })}
      locale={locale}
      text={locale === 'lv' ? lv.awards.table : text}
    />
  ).container;

describe('FigureCell, the winner’s turnover', () => {
  it('shows the turnover, the year and the employees, and a badge with the times when the price is larger', () => {
    const container = cell({});
    expect(container.textContent).toContain('20,000');
    expect(container.textContent).toContain('2025, 12 employees');
    expect(container.textContent).toContain('contract 2.5× the turnover');
  });

  it('writes the times with no decimal from 10 up, in the number format of the page', () => {
    expect(cell({ changes: { price: 240000 } }).textContent).toContain('contract 12× the');
    expect(cell({ changes: { price: 30000 }, locale: 'lv' }).textContent).toContain('1,5×');
  });

  it('says how long a year is when it is not about twelve months', () => {
    const container = cell({ changes: { reportPeriodStart: '2025-06-01' } });
    expect(container.textContent).toContain('2025, 7 mo., 12 employees');
  });

  it('uses the singular for one employee and the Latvian form for none', () => {
    expect(cell({ changes: { employees: 1 } }).textContent).toContain('1 employee');
    expect(cell({ changes: { employees: 1 } }).textContent).not.toContain('1 employees');
    expect(cell({ changes: { employees: 0 }, locale: 'lv' }).textContent).toContain('0 darbinieku');
  });

  it('says there was no turnover for a turnover of 0, and shows 0', () => {
    const container = cell({ changes: { turnover: 0 } });
    expect(container.textContent).toContain(text.noTurnover);
    expect(container.textContent).not.toContain('×');
  });

  it('has no badge when the price is below the turnover', () => {
    expect(cell({ changes: { price: 10000 } }).textContent).not.toContain('contract ');
  });

  it.each([
    ['a group', { parties: 2 }],
    ['a framework agreement', { framework: true, price: null }],
    ['a report more than 24 months old', {}],
  ])('shows the figures and no badge for %s (not comparable)', (_name, changes) => {
    const container = cell({ changes: { ...changes, comparable: false } });
    expect(container.textContent).toContain('20,000');
    expect(container.textContent).toContain('2025');
    expect(container.textContent).not.toContain('contract ');
    expect(container.textContent).not.toContain(text.noTurnover);
  });

  it('shows a dash and nothing else when there is no report', () => {
    const container = cell({
      changes: {
        turnover: null,
        employees: null,
        reportPeriodStart: null,
        reportPeriodEnd: null,
        comparable: false,
      },
    });
    expect(container.textContent).toBe('—');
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

describe('FigureCell, the turnover badge of a long contract', () => {
  const long = (termDays: number | null) =>
    cell({ changes: { price: 150000, termDays } }).textContent;

  it('says one year is compared, in words and for a screen reader', () => {
    // 150000 over 1096 days is 49,986 a year: 2.5 times 20,000.
    const shown = long(1096);
    expect(shown).toContain('contract per year 2.5×');
    expect(shown).toContain('one year of the contract is compared');
    expect(shown).not.toContain('contract 7.5×');
  });

  it('keeps the old wording for a contract compared whole', () => {
    expect(long(null)).toContain('contract 7.5× the turnover');
    expect(long(380)).toContain('contract 7.5× the turnover');
  });

  it('has no badge when one year’s part is below the turnover', () => {
    expect(cell({ changes: { price: 50000, termDays: 1826 } }).textContent).not.toContain(
      'contract'
    );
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

  it('marks one tender in a competition, and a screen reader hears where', () => {
    expect(offers({ changes: { offers: 1, oneTender: true } })).toBe(
      '1one tender in a competition'
    );
  });

  it('writes the lines in Latvian and in Russian', () => {
    expect(offers({ changes: { offers: 1, procedureKind: 'direct' }, locale: 'lv' })).toBe(
      '1bez izsludināšanas'
    );
    expect(offers({ changes: { offers: 1, oneTender: true }, locale: 'ru' })).toBe(
      '1один участник в конкурсе'
    );
  });
});
