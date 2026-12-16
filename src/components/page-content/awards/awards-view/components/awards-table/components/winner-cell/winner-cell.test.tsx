import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WinnerCell } from './winner-cell';
import { en } from '@/lib/i18n/en';
import { makeAwardRow } from '@/test-support/award-row';

const text = en.awards.table;

describe('WinnerCell', () => {
  it('shortens the legal form and shows the name alone: the number is on the company’s page', () => {
    const { container } = render(<WinnerCell row={makeAwardRow()} locale="lv" text={text} />);
    expect(container.textContent).toBe('SIA "Paraugs"');
  });

  it('never names a person: it says "private person" and shows no number', () => {
    const { container } = render(
      <WinnerCell
        row={makeAwardRow({
          winnerKind: 'person',
          winnerName: 'Testa Persona',
          winnerCompanyId: '123',
        })}
        locale="lv"
        text={text}
      />
    );
    expect(container.textContent).toBe(text.person);
  });

  it('labels a foreign company, with a number or without', () => {
    for (const winnerCompanyId of [null, 'EE1234']) {
      const { container } = render(
        <WinnerCell
          row={makeAwardRow({
            winnerKind: 'foreign',
            winnerName: 'Parauga GmbH',
            winnerCompanyId,
          })}
          locale="lv"
          text={text}
        />
      );
      expect(container.textContent).toBe(`Parauga GmbH${text.foreign}`);
    }
  });

  it('shows a dash for a company with no name', () => {
    const { container } = render(
      <WinnerCell
        row={makeAwardRow({ winnerName: null, winnerCompanyId: null })}
        locale="lv"
        text={text}
      />
    );
    expect(container.textContent).toBe('—');
  });

  it('links the name of a Latvian company to the list of its contracts, in the language of the page', () => {
    const { container } = render(<WinnerCell row={makeAwardRow()} locale="lv" text={text} />);
    const link = container.querySelector('a');
    expect(link?.getAttribute('href')).toBe('/lv/contracts?winnerId=40003000001');
    expect(link?.textContent).toBe('SIA "Paraugs"');
  });

  it('gives a foreign company, a person and a company with no number no link', () => {
    for (const changes of [
      { winnerKind: 'foreign', winnerName: 'Parauga GmbH', winnerCompanyId: null },
      { winnerKind: 'person', winnerName: null, winnerCompanyId: null },
      { winnerCompanyId: null },
      { winnerCompanyId: 'EE1234' },
    ] as const) {
      const { container } = render(
        <WinnerCell row={makeAwardRow(changes)} locale="lv" text={text} />
      );
      expect(container.querySelector('a')).toBeNull();
    }
  });
});
