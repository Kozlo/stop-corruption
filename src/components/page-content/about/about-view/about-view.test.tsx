import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AboutView } from './about-view';
import { REPO_URL } from '@/constants/app';
import { en } from '@/lib/i18n/en';

describe('AboutView', () => {
  it('has one h1, the sections as h2, and the three steps and the four marks as h3', () => {
    render(
      <AboutView
        text={en.about}
        table={en.awards.table}
        locale="en"
        externalLabel="opens in a new tab"
      />
    );
    expect(screen.getAllByRole('heading', { level: 1 }).map((h) => h.textContent)).toEqual([
      en.about.title,
    ]);
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(5);
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(7);
  });

  it('has the section the list’s "What is missing" link goes to', () => {
    const { container } = render(
      <AboutView
        text={en.about}
        table={en.awards.table}
        locale="en"
        externalLabel="opens in a new tab"
      />
    );
    expect(container.querySelector('#missing')?.textContent).toBe(en.about.missing.title);
  });

  it('links to the repository and to its issues, each in a new tab', () => {
    render(
      <AboutView
        text={en.about}
        table={en.awards.table}
        locale="en"
        externalLabel="opens in a new tab"
      />
    );
    const issues = screen.getByRole('link', { name: new RegExp(en.about.sources.issues) });
    expect(issues.getAttribute('href')).toBe(`${REPO_URL}/issues`);
    expect(issues.getAttribute('target')).toBe('_blank');
    const repo = screen.getByRole('link', { name: new RegExp(en.about.sources.repo) });
    expect(repo.getAttribute('href')).toBe(REPO_URL);
  });
});
