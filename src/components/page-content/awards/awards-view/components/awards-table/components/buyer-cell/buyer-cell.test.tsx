import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BuyerCell } from './buyer-cell';
import { en } from '@/lib/i18n/en';
import { makeAwardRow } from '@/test-support/award-row';

const kinds = en.awards.buyerKinds;
const person = en.awards.table.person;

const stateCompany = { authorityName: 'Valsts sabiedrība ar ierobežotu atbildību "Paraugs"' };

describe('BuyerCell', () => {
  it('shows the short name and the number, and no tag for a public body', () => {
    const { container } = render(
      <BuyerCell row={makeAwardRow(stateCompany)} locale="lv" kinds={kinds} person={person} />
    );
    expect(container.textContent).toBe('VSIA "Paraugs"90000000001');
  });

  it('tags a project procurement with its kind', () => {
    const { container } = render(
      <BuyerCell
        row={makeAwardRow({ ...stateCompany, buyerKind: 'project' })}
        locale="lv"
        kinds={kinds}
        person={person}
      />
    );
    expect(container.textContent).toBe(`VSIA "Paraugs"90000000001${kinds.project}`);
  });

  it('calls a buyer with no name a private person, and shows no number', () => {
    const { container } = render(
      <BuyerCell
        row={makeAwardRow({ authorityName: null, authorityId: null })}
        locale="lv"
        kinds={kinds}
        person={person}
      />
    );
    expect(container.textContent).toBe(person);
  });

  it('links the buyer’s name to the list of its contracts, in the language of the page', () => {
    const { container } = render(
      <BuyerCell row={makeAwardRow(stateCompany)} locale="ru" kinds={kinds} person={person} />
    );
    const link = container.querySelector('a');
    expect(link?.getAttribute('href')).toBe('/ru/contracts?authorityId=90000000001');
    expect(link?.textContent).toBe('VSIA "Paraugs"');
  });

  it('gives a buyer who is a private person, and a number that is no id, no link', () => {
    for (const changes of [
      { authorityName: null, authorityId: null },
      { authorityId: 'not an id!' },
    ]) {
      const { container } = render(
        <BuyerCell row={makeAwardRow(changes)} locale="lv" kinds={kinds} person={person} />
      );
      expect(container.querySelector('a')).toBeNull();
    }
  });
});
