import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CoverageTimeline } from './coverage-timeline';
import { en } from '@/lib/i18n/en';

describe('CoverageTimeline', () => {
  it('says in words what each part of the bar means', () => {
    const text = en.about.missing.timeline;
    const { container } = render(<CoverageTimeline text={text} />);
    const keys = [...container.querySelectorAll('li')].map((item) => item.textContent);
    expect(keys).toEqual([text.partialKey, text.completeKey]);
    expect(container.querySelector('.sc-coverage')?.getAttribute('aria-hidden')).toBe('true');
  });
});
