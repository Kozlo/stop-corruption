import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FigureCell } from './figure-cell';
import { en } from '@/lib/i18n/en';
import { lv } from '@/lib/i18n/lv';
import { makeAwardRow } from '@/test-support/award-row';
import type { AwardRow } from '@/types/award';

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
