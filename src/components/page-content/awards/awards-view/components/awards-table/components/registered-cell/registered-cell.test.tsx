import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RegisteredCell } from './registered-cell';
import { en } from '@/lib/i18n/en';
import type { AwardRow } from '@/types/award';

const text = en.awards.table;

const makeRow = (overrides: Partial<AwardRow>): AwardRow => ({
  id: 'a1',
  winnerName: null,
  winnerCompanyId: null,
  winnerKind: 'company',
  registered: '2020-01-15',
  ageDays: null,
  authorityName: null,
  authorityId: null,
  buyerKind: 'public',
  price: null,
  framework: false,
  offers: null,
  decided: '2026-01-20',
  eisUrl: null,
  ...overrides,
});

describe('RegisteredCell', () => {
  it('shows the date and no badge for a company older than two years', () => {
    const { container } = render(<RegisteredCell row={makeRow({})} locale="en" text={text} />);
    expect(container.textContent).toBe('15/01/2020');
  });

  it('adds the age in years and months for a young company', () => {
    const { container } = render(
      <RegisteredCell
        row={makeRow({ registered: '2025-01-15', decided: '2026-04-20' })}
        locale="en"
        text={text}
      />
    );
    expect(container.textContent).toContain('1 y 3 mo. old');
  });

  it('says "under a month old" for a company registered days before the decision', () => {
    const { container } = render(
      <RegisteredCell
        row={makeRow({ registered: '2026-01-10', decided: '2026-01-20' })}
        locale="en"
        text={text}
      />
    );
    expect(container.textContent).toContain(text.ageUnderMonth);
  });

  it('warns when the company was registered after the decision', () => {
    const { container } = render(
      <RegisteredCell
        row={makeRow({ registered: '2026-02-01', decided: '2026-01-20' })}
        locale="en"
        text={text}
      />
    );
    expect(container.textContent).toContain(text.registeredAfter);
    expect(container.textContent).not.toContain('old');
  });
});
