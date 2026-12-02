import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BuyerCell } from './buyer-cell';
import { en } from '@/lib/i18n/en';
import type { AwardRow } from '@/types/award';

const kinds = en.awards.buyerKinds;
const person = en.awards.table.person;

const makeRow = (overrides: Partial<AwardRow>): AwardRow => ({
  id: 'a1',
  winnerName: null,
  winnerCompanyId: null,
  winnerKind: 'company',
  registered: null,
  ageDays: null,
  authorityName: 'Valsts sabiedrība ar ierobežotu atbildību "Ceļi"',
  authorityId: '90000000001',
  buyerKind: 'public',
  price: null,
  framework: false,
  offers: null,
  decided: null,
  eisUrl: null,
  ...overrides,
});

describe('BuyerCell', () => {
  it('shows the short name and the number, and no tag for a public body', () => {
    const { container } = render(<BuyerCell row={makeRow({})} kinds={kinds} person={person} />);
    expect(container.textContent).toBe('VSIA "Ceļi"90000000001');
  });

  it('tags a project procurement with its kind', () => {
    const { container } = render(
      <BuyerCell row={makeRow({ buyerKind: 'project' })} kinds={kinds} person={person} />
    );
    expect(container.textContent).toBe(`VSIA "Ceļi"90000000001${kinds.project}`);
  });

  it('calls a buyer with no name a private person, and shows no number', () => {
    const { container } = render(
      <BuyerCell
        row={makeRow({ authorityName: null, authorityId: null })}
        kinds={kinds}
        person={person}
      />
    );
    expect(container.textContent).toBe(person);
  });
});
