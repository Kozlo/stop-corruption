import { describe, expect, it } from 'vitest';
import { registeredAfterDecision, youngWinnerAge } from '@/utils/winner-age';

const age = ({ registered, decided }: { registered: string | null; decided: string | null }) =>
  youngWinnerAge({ registered, decided });

describe('youngWinnerAge', () => {
  it('is under a month on the day and 15 days later', () => {
    expect(age({ registered: '2026-11-30', decided: '2026-11-30' })).toEqual({
      years: 0,
      months: 0,
    });
    expect(age({ registered: '2026-11-15', decided: '2026-11-30' })).toEqual({
      years: 0,
      months: 0,
    });
  });

  it('counts whole calendar months, not 30.4-day ones', () => {
    expect(age({ registered: '2026-04-02', decided: '2026-11-26' })).toEqual({
      years: 0,
      months: 7,
    });
    expect(age({ registered: '2025-09-09', decided: '2026-11-19' })).toEqual({
      years: 1,
      months: 2,
    });
    expect(age({ registered: '2025-11-30', decided: '2026-11-30' })).toEqual({
      years: 1,
      months: 0,
    });
  });

  it('keeps 729 days under two years (1 y 11 mo.) and gives nothing from 730', () => {
    expect(age({ registered: '2024-12-01', decided: '2026-11-30' })).toEqual({
      years: 1,
      months: 11,
    });
    expect(age({ registered: '2024-11-30', decided: '2026-11-30' })).toBeNull();
  });

  it('treats the end of a short month as the month being reached', () => {
    expect(age({ registered: '2026-01-31', decided: '2026-02-27' })).toEqual({
      years: 0,
      months: 0,
    });
    expect(age({ registered: '2026-01-31', decided: '2026-02-28' })).toEqual({
      years: 0,
      months: 1,
    });
  });

  it('gives nothing for an unknown date or a registration after the decision', () => {
    expect(age({ registered: null, decided: '2026-11-30' })).toBeNull();
    expect(age({ registered: '2026-12-15', decided: '2026-11-20' })).toBeNull();
  });
});

describe('registeredAfterDecision', () => {
  it('is true from one day after the decision, false on the day, before it, or unknown', () => {
    expect(registeredAfterDecision({ registered: '2026-12-01', decided: '2026-11-30' })).toBe(true);
    expect(registeredAfterDecision({ registered: '2026-11-30', decided: '2026-11-30' })).toBe(
      false
    );
    expect(registeredAfterDecision({ registered: '2026-11-29', decided: '2026-11-30' })).toBe(
      false
    );
    expect(registeredAfterDecision({ registered: null, decided: '2026-11-30' })).toBe(false);
  });
});
