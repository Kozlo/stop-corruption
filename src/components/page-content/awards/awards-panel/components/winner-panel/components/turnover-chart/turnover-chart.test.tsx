import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TurnoverChart } from './turnover-chart';
import type { PanelReport } from '@/types/award';

const report = ({ year, turnover }: { year: number; turnover: number | null }): PanelReport => ({
  periodStart: `${year}-01-01`,
  periodEnd: `${year}-12-31`,
  turnover,
  profit: null,
  equity: null,
  employees: null,
});

const renderChart = (reports: PanelReport[]) =>
  render(<TurnoverChart reports={reports} locale="en" caption="Turnover by year" />);

describe('TurnoverChart', () => {
  it('puts the oldest year first, each with its figure', () => {
    const { container } = renderChart([
      report({ year: 2025, turnover: 2_000_000 }),
      report({ year: 2024, turnover: 1_000_000 }),
    ]);
    const items = [...container.querySelectorAll('li')].map((item) => item.textContent);
    expect(items).toEqual(['2024€1m', '2025€2m']);
  });

  it('sizes each column against the largest year', () => {
    const { container } = renderChart([
      report({ year: 2025, turnover: 2_000_000 }),
      report({ year: 2024, turnover: 1_000_000 }),
    ]);
    const sizes = [...container.querySelectorAll('li')].map((item) =>
      item.style.getPropertyValue('--sc-bar-size')
    );
    expect(sizes).toEqual(['50%', '100%']);
  });

  it('shows a dash and no column for a year with no figure', () => {
    const { container } = renderChart([report({ year: 2025, turnover: null })]);
    const item = container.querySelector('li');
    expect(item?.textContent).toBe('2025—');
    expect(item?.style.getPropertyValue('--sc-bar-size')).toBe('0%');
  });
});
