import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Marks } from './marks';
import { en } from '@/lib/i18n/en';
import { lv } from '@/lib/i18n/lv';

describe('Marks', () => {
  it('has a card for each of the four marks', () => {
    render(
      <Marks text={en.about.marks} warning={en.about.mark} table={en.awards.table} locale="en" />
    );
    const titles = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
    expect(titles).toEqual([
      en.about.marks.age.title,
      en.about.marks.turnover.title,
      en.about.marks.tenders.title,
      en.about.marks.procedure.title,
    ]);
  });

  it('draws the badges in the table’s own words and the page’s language', () => {
    const { container } = render(
      <Marks text={lv.about.marks} warning={lv.about.mark} table={lv.awards.table} locale="lv" />
    );
    expect(container.textContent).toContain(lv.awards.table.oneTender);
    expect(container.textContent).toContain('2,0');
  });

  it('starts with the warning that a mark is a question', () => {
    render(
      <Marks text={en.about.marks} warning={en.about.mark} table={en.awards.table} locale="en" />
    );
    expect(screen.getByRole('note').textContent).toContain(en.about.mark.body);
  });
});
