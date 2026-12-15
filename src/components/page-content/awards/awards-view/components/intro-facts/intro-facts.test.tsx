import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { IntroFacts } from './intro-facts';
import { en } from '@/lib/i18n/en';

const view = ({ day, today = '2026-12-02' }: { day: string | null; today?: string }) =>
  render(<IntroFacts day={day} today={today} locale="en" text={en.awards} aboutHref="/en/about" />)
    .container;

describe('IntroFacts', () => {
  it('says the data is current, with the date, when the last day is recent', () => {
    const shown = view({ day: '2026-12-01' }).textContent;
    expect(shown).toContain(en.awards.intro.updated);
    expect(shown).toContain('Data up to 01/12/2026');
  });

  it('warns, with the date, when the last day is over three days old', () => {
    const container = view({ day: '2026-11-20' });
    expect(container.textContent).toContain(
      'Data not updated since 20/11/2026: the latest notices may be missing.'
    );
    expect(container.textContent).not.toContain(en.awards.intro.updated);
  });

  it('says nothing is imported yet when there is no day', () => {
    expect(view({ day: null }).textContent).toContain(en.awards.freshness.none);
  });

  it('still counts a day three days back as current', () => {
    expect(view({ day: '2026-11-29' }).textContent).toContain('Data up to');
  });

  it('links to what is missing and to how to read the data', () => {
    view({ day: '2026-12-01' });
    expect(
      screen.getByRole('link', { name: en.awards.intro.coverageLink }).getAttribute('href')
    ).toBe('/en/about#missing');
    expect(screen.getByRole('link', { name: en.awards.intro.howToRead }).getAttribute('href')).toBe(
      '/en/about'
    );
  });
});
