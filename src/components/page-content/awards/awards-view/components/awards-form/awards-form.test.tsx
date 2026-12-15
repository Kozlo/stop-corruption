import { fireEvent, render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AwardsForm } from './awards-form';

const router = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock('next/navigation', () => ({ useRouter: () => router }));

const submitWith = ({ fields }: { fields: Record<string, string> }) => {
  const { container } = render(
    <AwardsForm basePath="/lv">
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} name={name} defaultValue={value} aria-label={name} />
      ))}
      <button type="submit">Go</button>
    </AwardsForm>
  );
  fireEvent.submit(container.querySelector('form') as HTMLFormElement);
};

describe('AwardsForm', () => {
  beforeEach(() => router.push.mockClear());

  it('sends the fields as the address of the same page, without a page load', () => {
    submitWith({ fields: { winner: 'Paraugs', authority: '' } });
    expect(router.push).toHaveBeenCalledTimes(1);
    expect(router.push).toHaveBeenCalledWith('/lv?winner=Paraugs', { scroll: false });
  });

  it('leaves out an empty or default field, so the address is the bare page', () => {
    submitWith({ fields: { winner: '', order: 'decided-desc' } });
    expect(router.push).toHaveBeenCalledWith('/lv', { scroll: false });
  });

  it('reads the sort select as sort and direction', () => {
    submitWith({ fields: { order: 'price-asc' } });
    const address = String(router.push.mock.calls[0]?.[0]);
    expect(address).toContain('sort=price');
    expect(address).toContain('direction=asc');
  });

  it('sends the kind of procedure and the mark, and drops a single that is not 1', () => {
    submitWith({ fields: { procedure: 'direct', single: '1' } });
    expect(router.push).toHaveBeenCalledWith('/lv?procedure=direct&single=1', { scroll: false });
    router.push.mockClear();
    submitWith({ fields: { procedure: 'other', single: 'on' } });
    expect(router.push).toHaveBeenCalledWith('/lv', { scroll: false });
  });

  it('loads a sort link inside the page in place, keeping the scroll position', () => {
    const { getByText } = render(
      <main>
        <AwardsForm basePath="/">
          <a href="/?sort=price">Price</a>
        </AwardsForm>
      </main>
    );
    fireEvent.click(getByText('Price'));
    expect(router.push).toHaveBeenCalledWith('/?sort=price', { scroll: false });
  });

  it('leaves a click with a key held to the browser', () => {
    const { getByText } = render(
      <main>
        <AwardsForm basePath="/">
          <a href="/?sort=price">Price</a>
        </AwardsForm>
      </main>
    );
    fireEvent.click(getByText('Price'), { metaKey: true });
    expect(router.push).not.toHaveBeenCalled();
  });

  it('keeps the form’s own action so a submit before hydration is a plain GET', () => {
    const { container } = render(<AwardsForm basePath="/lv">x</AwardsForm>);
    expect(container.querySelector('form')?.getAttribute('action')).toBe('/lv');
  });
});
