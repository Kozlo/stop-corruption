import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EisCell } from './eis-cell';
import { en } from '@/lib/i18n/en';
import { makeAwardRow } from '@/test-support/award-row';

const text = en.awards.table;

describe('EisCell', () => {
  it('links to the tender, named for its buyer', () => {
    render(<EisCell row={makeAwardRow()} text={text} externalLabel="opens in a new tab" />);
    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toBe('https://eis.example/tender/1');
    expect(link.textContent).toContain('Documents (EIS): Parauga pašvaldība');
  });

  it('names a buyer who is a private person with the page-language word', () => {
    render(
      <EisCell
        row={makeAwardRow({ authorityName: null })}
        text={text}
        externalLabel="opens in a new tab"
      />
    );
    expect(screen.getByRole('link').textContent).toContain(`Documents (EIS): ${text.person}`);
  });

  it('shows a dash and no link when the tender has no address', () => {
    const { container } = render(
      <EisCell
        row={makeAwardRow({ eisUrl: null })}
        text={text}
        externalLabel="opens in a new tab"
      />
    );
    expect(container.textContent).toBe('—');
    expect(screen.queryByRole('link')).toBeNull();
  });
});
