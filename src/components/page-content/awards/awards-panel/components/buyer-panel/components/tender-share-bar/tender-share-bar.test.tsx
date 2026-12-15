import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TenderShareBar } from './tender-share-bar';

const renderBar = ({ single, stated }: { single: number; stated: number }) =>
  render(
    <TenderShareBar
      single={single}
      stated={stated}
      singleLabel={`One tender: ${single}`}
      restLabel={`Two or more: ${stated - single}`}
    />
  );

const shareOf = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('.sc-share')?.style.getPropertyValue('--sc-share');

describe('TenderShareBar', () => {
  it('fills the one-tender part by its share of the counted competitions', () => {
    const { container } = renderBar({ single: 1, stated: 4 });
    expect(shareOf(container)).toBe('25.0%');
  });

  it('names both parts in words', () => {
    const { container } = renderBar({ single: 1, stated: 4 });
    expect(container.textContent).toBe('One tender: 1Two or more: 3');
  });

  it('draws no one-tender part when nothing is counted', () => {
    const { container } = renderBar({ single: 0, stated: 0 });
    expect(shareOf(container)).toBe('0.0%');
  });
});
