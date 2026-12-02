import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WinnerCell } from './winner-cell';
import { en } from '@/lib/i18n/en';
import type { AwardRow } from '@/types/award';

const text = en.awards.table;

const makeRow = (overrides: Partial<AwardRow>): AwardRow => ({
  id: 'a1',
  winnerName: 'Sabiedrība ar ierobežotu atbildību "Dzintars"',
  winnerCompanyId: '40003000001',
  winnerKind: 'company',
  registered: null,
  ageDays: null,
  authorityName: null,
  authorityId: null,
  buyerKind: 'public',
  price: null,
  framework: false,
  offers: null,
  decided: null,
  eisUrl: null,
  ...overrides,
});

describe('WinnerCell', () => {
  it('shortens the legal form and shows the company number below the name', () => {
    const { container } = render(<WinnerCell row={makeRow({})} text={text} />);
    expect(container.textContent).toBe('SIA "Dzintars"40003000001');
  });

  it('never names a person: it says "private person" and shows no number', () => {
    const { container } = render(
      <WinnerCell
        row={makeRow({ winnerKind: 'person', winnerName: 'Jānis Bērziņš', winnerCompanyId: '123' })}
        text={text}
      />
    );
    expect(container.textContent).toBe(text.person);
  });

  it('labels a foreign company that has no number', () => {
    const { container } = render(
      <WinnerCell
        row={makeRow({ winnerKind: 'foreign', winnerName: 'Acme GmbH', winnerCompanyId: null })}
        text={text}
      />
    );
    expect(container.textContent).toBe(`Acme GmbH${text.foreign}`);
  });

  it('shows a dash for a company with no name', () => {
    const { container } = render(
      <WinnerCell row={makeRow({ winnerName: null, winnerCompanyId: null })} text={text} />
    );
    expect(container.textContent).toBe('—');
  });
});
