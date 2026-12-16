import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HomeView } from './home-view';
import { AWARD_VIEW_IDS } from '@/constants/award-views';
import { lv } from '@/lib/i18n/lv';

const view = () =>
  render(
    <HomeView
      locale="lv"
      text={lv.home}
      table={lv.awards.table}
      steps={lv.about.steps}
      figures={<span>figures</span>}
    />
  );

describe('HomeView', () => {
  it('has one h1, the hero’s title, and the five sections and the closing panel as h2', () => {
    view();
    expect(screen.getAllByRole('heading', { level: 1 }).map((h) => h.textContent)).toEqual([
      lv.home.hero.title,
    ]);
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      lv.home.why.title,
      lv.home.how.title,
      lv.home.uses.title,
      lv.home.principles.title,
      lv.home.closing.title,
    ]);
  });

  it('leads to the list in its own language, at its own address, from the hero and the closing panel', () => {
    view();
    const links = screen.getAllByRole('link', { name: lv.home.hero.primary });
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/lv/contracts',
      '/lv/contracts',
    ]);
    expect(screen.getByRole('link', { name: lv.home.hero.secondary }).getAttribute('href')).toBe(
      '/lv/flags'
    );
    expect(screen.getByRole('link', { name: lv.home.closing.secondary }).getAttribute('href')).toBe(
      '/lv/about'
    );
  });

  it('counts the ready-made views from the list of them', () => {
    view();
    expect(screen.getByText(new RegExp(`^${AWARD_VIEW_IDS.length} gatavi skati`))).toBeTruthy();
  });

  it('names the figures’ region and puts the figures in it', () => {
    view();
    expect(screen.getByRole('region', { name: lv.home.figures.label }).textContent).toBe('figures');
  });
});
