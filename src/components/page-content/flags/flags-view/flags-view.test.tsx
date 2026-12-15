import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FlagsView } from './flags-view';
import { AWARD_VIEW_IDS } from '@/constants/award-views';
import { REPORT_URLS } from '@/constants/app';
import { en } from '@/lib/i18n/en';

describe('FlagsView', () => {
  it('links to both places to report, in a new tab', () => {
    const actions = Object.fromEntries(AWARD_VIEW_IDS.map((id) => [id, null])) as Record<
      (typeof AWARD_VIEW_IDS)[number],
      null
    >;
    render(<FlagsView text={en.views} externalLabel="opens in a new tab" actions={actions} />);
    const knab = screen.getByRole('link', { name: new RegExp(en.views.next.knab) });
    const council = screen.getByRole('link', { name: new RegExp(en.views.next.competition) });
    expect(knab.getAttribute('href')).toBe(REPORT_URLS.knab);
    expect(council.getAttribute('href')).toBe(REPORT_URLS.competition);
    expect(knab.getAttribute('target')).toBe('_blank');
  });
});
