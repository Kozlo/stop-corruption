import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FreshnessNote } from './freshness-note';
import { en } from '@/lib/i18n/en';

const text = en.awards.freshness;

describe('FreshnessNote', () => {
  it('says the data is current, with the date, when the last day is recent', () => {
    const { container } = render(
      <FreshnessNote day="2026-12-01" today="2026-12-02" locale="en" text={text} />
    );
    expect(container.textContent).toBe('Data up to 01/12/2026');
  });

  it('warns, with the date, when the last day is over three days old', () => {
    const { container } = render(
      <FreshnessNote day="2026-11-20" today="2026-12-02" locale="en" text={text} />
    );
    expect(container.textContent).toBe(
      'Data not updated since 20/11/2026: the latest notices may be missing.'
    );
  });

  it('says nothing is imported yet when there is no day', () => {
    const { container } = render(
      <FreshnessNote day={null} today="2026-12-02" locale="en" text={text} />
    );
    expect(container.textContent).toBe(text.none);
  });

  it('still counts a day three days back as current', () => {
    const { container } = render(
      <FreshnessNote day="2026-11-29" today="2026-12-02" locale="en" text={text} />
    );
    expect(container.textContent).toContain('Data up to');
  });
});
