import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HomeFigures } from './home-figures';
import { lv } from '@/lib/i18n/lv';

describe('HomeFigures', () => {
  it('writes the counts and the day as the language does', () => {
    const { container } = render(
      <HomeFigures
        text={lv.home.figures}
        locale="lv"
        values={{ contracts: 84655, single: 15369, limit: 143, importedDay: '2026-12-15' }}
      />
    );
    const values = [...container.querySelectorAll('.ds-stat-list__value')].map(
      (value) => value.textContent
    );
    expect(values).toEqual(['84\u00a0655', '15\u00a0369', '143', '15.12.2026']);
  });

  it('shows a dash for the day before the first import', () => {
    render(
      <HomeFigures
        text={lv.home.figures}
        locale="lv"
        values={{ contracts: 0, single: 0, limit: 0, importedDay: null }}
      />
    );
    expect(screen.getByText('—')).toBeTruthy();
  });

  it('keeps the labels and shows no figure while the figures load', () => {
    render(<HomeFigures text={lv.home.figures} locale="lv" values={null} />);
    expect(screen.getByText(lv.home.figures.contracts)).toBeTruthy();
    expect(screen.queryByText(/^[\d\s.]+$/)).toBeNull();
  });
});
