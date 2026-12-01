import { describe, expect, it } from 'vitest';
import { isStale, todayInRiga } from '@/utils/data-freshness';

describe('isStale', () => {
  it('is fresh at 0 to 3 days behind and stale at 4', () => {
    expect(isStale({ day: '2026-11-30', today: '2026-11-30' })).toBe(false);
    expect(isStale({ day: '2026-11-27', today: '2026-11-30' })).toBe(false);
    expect(isStale({ day: '2026-11-26', today: '2026-11-30' })).toBe(true);
  });

  it('is stale when nothing has been imported', () => {
    expect(isStale({ day: null, today: '2026-11-30' })).toBe(true);
  });
});

describe('todayInRiga', () => {
  it('is the next day in Riga when it is late in the evening in UTC', () => {
    expect(todayInRiga({ now: new Date('2026-06-30T22:30:00Z') })).toBe('2026-07-01');
    expect(todayInRiga({ now: new Date('2026-12-01T21:30:00Z') })).toBe('2026-12-01');
  });
});
