import { describe, expect, it } from 'vitest';
import { greet } from '@/actions/greet';

const formWith = (name?: string): FormData => {
  const form = new FormData();
  if (name !== undefined) form.set('name', name);
  return form;
};

describe('greet', () => {
  it('greets a name', async () => {
    expect(await greet(formWith('Ada'))).toEqual({ status: 'success', name: 'Ada' });
  });

  it('trims the name', async () => {
    expect(await greet(formWith('  Ada  '))).toEqual({ status: 'success', name: 'Ada' });
  });

  it('accepts a name of 50 characters and refuses one of 51', async () => {
    expect(await greet(formWith('a'.repeat(50)))).toEqual({
      status: 'success',
      name: 'a'.repeat(50),
    });
    expect(await greet(formWith('a'.repeat(51)))).toEqual({ status: 'error' });
  });

  it('refuses an empty name, one of spaces, and a form with no name field', async () => {
    expect(await greet(formWith(''))).toEqual({ status: 'error' });
    expect(await greet(formWith('   '))).toEqual({ status: 'error' });
    expect(await greet(formWith())).toEqual({ status: 'error' });
  });

  it('refuses a file in the name field', async () => {
    const form = new FormData();
    form.set('name', new File(['x'], 'x.txt'));
    expect(await greet(form)).toEqual({ status: 'error' });
  });
});
