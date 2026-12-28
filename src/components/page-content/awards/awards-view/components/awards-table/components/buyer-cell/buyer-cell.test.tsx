import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BuyerCell } from './buyer-cell';
import { en } from '@/lib/i18n/en';
import { makeAwardRow } from '@/test-support/award-row';

const kinds = en.awards.buyerKinds;
const text = en.awards.table;

const stateCompany = { authorityName: 'Valsts sabiedrība ar ierobežotu atbildību "Paraugs"' };

describe('BuyerCell', () => {
  it('shows the short name alone, and no tag for a public body', () => {
    const { container } = render(
      <BuyerCell
        row={makeAwardRow(stateCompany)}
        locale="lv"
        kinds={kinds}
        text={text}
        bought={null}
      />
    );
    expect(container.textContent).toBe('VSIA "Paraugs"');
  });

  it('tags a project procurement with its kind', () => {
    const { container } = render(
      <BuyerCell
        row={makeAwardRow({ ...stateCompany, buyerKind: 'project' })}
        locale="lv"
        kinds={kinds}
        text={text}
        bought={null}
      />
    );
    expect(container.textContent).toBe(`VSIA "Paraugs"${kinds.project}`);
  });

  it('says under the name what was bought, before the tag', () => {
    const { container } = render(
      <BuyerCell
        row={makeAwardRow({ ...stateCompany, buyerKind: 'project' })}
        locale="lv"
        kinds={kinds}
        text={text}
        bought="Office supplies"
      />
    );
    expect(container.textContent).toBe(
      `VSIA "Paraugs"Procurement: Office supplies${kinds.project}`
    );
  });

  it('calls a buyer with no name a private person', () => {
    const { container } = render(
      <BuyerCell
        row={makeAwardRow({ authorityName: null, authorityId: null })}
        locale="lv"
        kinds={kinds}
        text={text}
        bought={null}
      />
    );
    expect(container.textContent).toBe(text.person);
  });

  it('links the buyer’s name to the list of its contracts, in the language of the page', () => {
    const { container } = render(
      <BuyerCell
        row={makeAwardRow(stateCompany)}
        locale="ru"
        kinds={kinds}
        text={text}
        bought={null}
      />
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
        <BuyerCell
          row={makeAwardRow(changes)}
          locale="lv"
          kinds={kinds}
          text={text}
          bought={null}
        />
      );
      expect(container.querySelector('a')).toBeNull();
    }
  });
});
