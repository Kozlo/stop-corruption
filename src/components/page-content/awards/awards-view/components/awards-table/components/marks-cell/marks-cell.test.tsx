import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MarksCell } from './marks-cell';
import { en } from '@/lib/i18n/en';
import { lv } from '@/lib/i18n/lv';
import { makeAwardRow } from '@/test-support/award-row';
import type { AwardRow } from '@/types/award';

const REPORTED: Partial<AwardRow> = {
  price: 50000,
  reportPeriodStart: '2025-01-01',
  reportPeriodEnd: '2025-12-31',
  turnover: 20000,
  employees: 12,
  comparable: true,
};

const marks = ({ changes = {}, locale = 'en' }: { changes?: Partial<AwardRow>; locale?: string }) =>
  Array.from(
    render(
      <MarksCell
        row={makeAwardRow(changes)}
        locale={locale}
        text={locale === 'lv' ? lv.awards.table : en.awards.table}
      />
    ).container.querySelectorAll('.ds-badge')
  ).map((badge) => badge.textContent);

describe('MarksCell', () => {
  it('is a dash for a row with no mark', () => {
    const { container } = render(
      <MarksCell row={makeAwardRow()} locale="en" text={en.awards.table} />
    );
    expect(container.textContent).toBe('—');
  });

  it('writes each mark out in full, in the order of the columns before it', () => {
    expect(
      marks({
        changes: {
          ...REPORTED,
          registered: '2025-07-01',
          decided: '2026-02-10',
          atLimit: true,
          oneTender: true,
        },
      })
    ).toEqual([
      'winner 7 mo. old',
      'at the limit of a small procurement',
      'one tender in a competition',
      'contract 2.5× the turnover',
    ]);
  });

  it('says the winner was registered after the decision', () => {
    expect(marks({ changes: { registered: '2026-02-01', decided: '2026-01-20' } })).toContain(
      en.awards.table.registeredAfter
    );
  });

  it('says one year of a long contract is compared', () => {
    // 150000 over 1096 days is 49,986 a year: 2.5 times 20,000.
    expect(marks({ changes: { ...REPORTED, price: 150000, termDays: 1096 } })).toEqual([
      'contract per year 2.5× the turnover (one year of the contract is compared)',
    ]);
  });

  it('says the winner had no turnover for a turnover of 0', () => {
    expect(marks({ changes: { ...REPORTED, turnover: 0 } })).toEqual([en.awards.table.noTurnover]);
  });

  it('has no turnover mark when the price is below the turnover, or the row is not comparable', () => {
    expect(marks({ changes: { ...REPORTED, price: 10000 } })).toEqual([]);
    expect(marks({ changes: { ...REPORTED, parties: 2, comparable: false } })).toEqual([]);
  });

  it('writes the times in the number format of the page', () => {
    expect(marks({ changes: { ...REPORTED, price: 30000 }, locale: 'lv' })).toEqual([
      'līgums 1,5× pret apgrozījumu',
    ]);
  });
});
