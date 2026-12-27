import { describe, expect, it } from 'vitest';
import { isAuthorityId, isWinnerId } from '@/utils/exact-ids';

// A row's cell links to the view of its number: only a number the filter reads back as itself.
describe('the numbers a view can be of', () => {
  it('takes a number as the import stores it', () => {
    expect(isWinnerId({ id: '40003000001' })).toBe(true);
    expect(isAuthorityId({ id: '90000000001' })).toBe(true);
    expect(isAuthorityId({ id: 'EU-123A' })).toBe(true);
  });

  it('leaves out a number in another spelling, which the filter would read as the plain one', () => {
    for (const id of ['LV90000000001', '900000-00001', 'LV-90000000001']) {
      expect(isAuthorityId({ id })).toBe(false);
      expect(isWinnerId({ id })).toBe(false);
    }
  });

  it('leaves out a personal code', () => {
    for (const id of ['01019012345', '010190-12345', 'LV01019012345', '32123456789']) {
      expect(isAuthorityId({ id })).toBe(false);
      expect(isWinnerId({ id })).toBe(false);
    }
  });
});
