import { describe, expect, it } from 'vitest';
import { isCountedCompetition, isOneTender, procedureKind } from '@/utils/procedure-kind';

describe('procedureKind', () => {
  it('is direct for a procedure without a call, whatever the notice type', () => {
    expect(
      procedureKind({ noticeType: 'pil-award', procedureType: 'neg-wo-call', directReason: null })
    ).toBe('direct');
  });

  it('is direct for every voluntary notice, with or without a procedure type', () => {
    for (const noticeType of ['pil-exante', 'sps-exante', 'adjil-exante']) {
      expect(procedureKind({ noticeType, procedureType: null, directReason: null })).toBe('direct');
      expect(procedureKind({ noticeType, procedureType: 'open', directReason: null })).toBe(
        'direct'
      );
    }
  });

  it('is direct when the notice states a reason for awarding without a call, whatever the type', () => {
    for (const procedureType of ['open', 'restricted', null]) {
      for (const directReason of ['match', 'no-tenders', 'audits', 'qualification']) {
        expect(
          procedureKind({ noticeType: 'pil-concluded-contract', procedureType, directReason })
        ).toBe('direct');
      }
    }
  });

  it('is competition for any other stated procedure type', () => {
    for (const procedureType of ['open', 'restricted', 'neg-w-call', 'comp-dial', 'other']) {
      expect(procedureKind({ noticeType: 'pil-award', procedureType, directReason: null })).toBe(
        'competition'
      );
    }
  });

  it('is unstated when the notice states no procedure type', () => {
    expect(
      procedureKind({ noticeType: 'mk-result', procedureType: null, directReason: null })
    ).toBe('unstated');
    expect(
      procedureKind({ noticeType: 'sps-iv-result', procedureType: null, directReason: null })
    ).toBe('unstated');
    expect(
      procedureKind({ noticeType: 'pil-award', procedureType: null, directReason: null })
    ).toBe('unstated');
  });
});

describe('the mark "one tender in a competition"', () => {
  const marked = {
    offers: 1,
    kind: 'competition',
    framework: false,
    lotFramework: 'none',
  } as const;

  it('marks a competition with one tender whose lot says none or nothing', () => {
    expect(isOneTender(marked)).toBe(true);
    expect(isOneTender({ ...marked, lotFramework: null })).toBe(true);
  });

  it('leaves out each row that fails one condition', () => {
    expect(isOneTender({ ...marked, offers: 2 })).toBe(false);
    expect(isOneTender({ ...marked, offers: null })).toBe(false);
    expect(isOneTender({ ...marked, kind: 'direct' })).toBe(false);
    expect(isOneTender({ ...marked, kind: 'unstated' })).toBe(false);
    expect(isOneTender({ ...marked, framework: true })).toBe(false);
    for (const lotFramework of ['fa-wo-rc', 'fa-w-rc', 'fa-mix']) {
      expect(isOneTender({ ...marked, lotFramework })).toBe(false);
    }
  });

  it('counts a competition with any number of tenders among the rows the share is counted over', () => {
    const competition = { kind: 'competition', framework: false, lotFramework: 'none' } as const;
    expect(isCountedCompetition(competition)).toBe(true);
    expect(isCountedCompetition({ ...competition, kind: 'direct' })).toBe(false);
    expect(isCountedCompetition({ ...competition, lotFramework: 'fa-mix' })).toBe(false);
  });
});
