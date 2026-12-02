import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EisCell } from './eis-cell';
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
  authorityName: 'Rīgas dome',
  authorityId: null,
  buyerKind: 'public',
  price: null,
  framework: false,
  offers: null,
  decided: null,
  eisUrl: 'https://eis.gov.lv/tender/1',
  ...overrides,
});

describe('EisCell', () => {
  it('links to the tender, named for its buyer', () => {
    render(<EisCell row={makeRow({})} text={text} externalLabel="opens in a new tab" />);
    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toBe('https://eis.gov.lv/tender/1');
    expect(link.textContent).toContain('EIS: Rīgas dome');
  });

  it('names a buyer who is a private person with the page-language word', () => {
    render(
      <EisCell
        row={makeRow({ authorityName: null })}
        text={text}
        externalLabel="opens in a new tab"
      />
    );
    expect(screen.getByRole('link').textContent).toContain(`EIS: ${text.person}`);
  });

  it('shows a dash and no link when the tender has no address', () => {
    const { container } = render(
      <EisCell row={makeRow({ eisUrl: null })} text={text} externalLabel="opens in a new tab" />
    );
    expect(container.textContent).toBe('—');
    expect(screen.queryByRole('link')).toBeNull();
  });
});
