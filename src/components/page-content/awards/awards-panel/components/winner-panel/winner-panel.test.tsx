import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WinnerPanel } from './winner-panel';
import { en } from '@/lib/i18n/en';
import { lv } from '@/lib/i18n/lv';
import type { PanelReport, WinnerFacts } from '@/types/award';

const text = en.awards.panel.winner;

const report = (changes: Partial<PanelReport> = {}): PanelReport => ({
  periodStart: '2025-01-01',
  periodEnd: '2025-12-31',
  turnover: 120000,
  profit: -4500,
  equity: 60000,
  employees: 7,
  ...changes,
});

const FACTS: WinnerFacts = {
  companyId: '40000000001',
  name: 'Sabiedrība ar ierobežotu atbildību "Paraugs"',
  registered: '2015-02-03',
  terminated: null,
  reports: [
    report(),
    report({ periodStart: '2024-01-01', periodEnd: '2024-12-31', turnover: 90000 }),
  ],
  contracts: 3,
  buyers: 2,
};

const view = ({ facts = FACTS, locale = 'en' }: { facts?: WinnerFacts; locale?: string }) =>
  render(
    <WinnerPanel
      title="At a glance"
      facts={facts}
      locale={locale}
      text={locale === 'lv' ? lv.awards.panel.winner : text}
      reportMonths={en.awards.table.reportMonths}
    />
  ).container;

describe('WinnerPanel', () => {
  it('shows the number, the registration, the two counts and the latest year’s figures', () => {
    const container = view({});
    expect(container.querySelector('h2')?.textContent).toBe('At a glance');
    const text_ = container.textContent ?? '';
    expect(text_).toContain('40000000001');
    expect(text_).toContain('03/02/2015');
    expect(container.querySelector('dt')).not.toBeNull();
    expect(text_).toMatch(/Contracts in the list.*3/);
    expect(text_).toMatch(/Buyers.*2/);
    expect(text_).toMatch(/Turnover.*€120k.*2025/);
    expect(text_).toMatch(/Employees.*7.*2025/);
    expect(container.textContent).not.toContain('Removed from the register');
  });

  it('lists the reports newest first, with the register’s own figures and a negative profit as it is', () => {
    const container = view({});
    const rows = [...container.querySelectorAll('tbody tr')].map((row) => row.textContent ?? '');
    expect(rows).toHaveLength(2);
    expect(rows[0]).toContain('2025');
    expect(rows[0]).toContain('120,000');
    expect(rows[0]).toContain('-€4,500');
    expect(rows[1]).toContain('2024');
  });

  it('says how long a year is when it is not about twelve months', () => {
    const container = view({
      facts: { ...FACTS, reports: [report({ periodStart: '2025-06-01' })] },
    });
    expect(container.querySelector('tbody')?.textContent).toContain('2025, 7 mo.');
  });

  it('says when the company was removed from the register', () => {
    const container = view({ facts: { ...FACTS, terminated: '2026-09-30' } });
    expect(container.textContent).toContain('Removed from the register on 30/09/2026');
  });

  it('says there are no reports, and shows no table, for a company without any', () => {
    const container = view({ facts: { ...FACTS, reports: [] } });
    expect(container.textContent).toContain(text.noReports);
    expect(container.querySelector('table')).toBeNull();
  });

  it('draws the turnover by year, oldest first, beside the table of figures', () => {
    const years = [...view({}).querySelectorAll('figure li')].map((item) => item.textContent);
    expect(years).toEqual(['2024€90k', '2025€120k']);
  });

  it('shows a dash for a missing figure', () => {
    const container = view({
      facts: {
        ...FACTS,
        name: null,
        registered: null,
        reports: [report({ turnover: null, employees: null })],
      },
    });
    expect(container.querySelector('tbody tr')?.textContent).toContain('—');
  });

  it('says the list holds no contracts for an unknown or never-winning number, and nothing else', () => {
    const container = view({
      facts: { ...FACTS, name: null, registered: null, reports: [], contracts: 0, buyers: 0 },
    });
    expect(container.textContent).toBe('The list holds no contracts for number 40000000001.');
  });

  it('is written in Latvian for a Latvian page', () => {
    const container = view({ locale: 'lv' });
    expect(container.textContent).toContain(lv.awards.panel.winner.reportsTitle);
    expect(container.textContent).toContain('03.02.2015');
  });
});
