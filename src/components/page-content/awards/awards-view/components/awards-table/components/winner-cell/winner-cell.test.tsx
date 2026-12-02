import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WinnerCell } from './winner-cell';
import { en } from '@/lib/i18n/en';
import { makeAwardRow } from '@/test-support/award-row';

const text = en.awards.table;

describe('WinnerCell', () => {
  it('shortens the legal form and shows the company number below the name', () => {
    const { container } = render(<WinnerCell row={makeAwardRow()} text={text} />);
    expect(container.textContent).toBe('SIA "Paraugs"40003000001');
  });

  it('never names a person: it says "private person" and shows no number', () => {
    const { container } = render(
      <WinnerCell
        row={makeAwardRow({
          winnerKind: 'person',
          winnerName: 'Testa Persona',
          winnerCompanyId: '123',
        })}
        text={text}
      />
    );
    expect(container.textContent).toBe(text.person);
  });

  it('labels a foreign company that has no number', () => {
    const { container } = render(
      <WinnerCell
        row={makeAwardRow({
          winnerKind: 'foreign',
          winnerName: 'Parauga GmbH',
          winnerCompanyId: null,
        })}
        text={text}
      />
    );
    expect(container.textContent).toBe(`Parauga GmbH${text.foreign}`);
  });

  it('shows a dash for a company with no name', () => {
    const { container } = render(
      <WinnerCell row={makeAwardRow({ winnerName: null, winnerCompanyId: null })} text={text} />
    );
    expect(container.textContent).toBe('—');
  });
});
