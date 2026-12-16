import 'server-only';
import { row } from '@/services/awards-fixture-row';
import type { AwardRow } from '@/types/award';

/*
 * Two small purchases of one buyer from one company in 2025, 26,000 and 19,500:
 * together past the limit of 42,000, so the filter "small purchases that add
 * up" finds exactly these. Decided in 2025, they are the last rows of the list.
 */
const SPLIT_WINNER = {
  winnerName: 'Sabiedrība ar ierobežotu atbildību "DAĻĀS PIEGĀDĀTS"',
  winnerCompanyId: '40103999003',
  registered: '2010-09-09',
  authorityName: 'Tukuma novada pašvaldība',
  legalBasis: 'law-9',
  nature: 'services',
};

export const SPLIT_PARTS: AwardRow[] = [
  row({ n: 70, ...SPLIT_WINNER, price: 26000, offers: 2, decided: '2025-09-22' }),
  row({ n: 71, ...SPLIT_WINNER, price: 19500, offers: 3, decided: '2025-03-10' }),
];

/**
 * The rows that are small procurements (`law-9`), by id, with the kind of
 * their limit: what the filter "small purchases that add up" sums in
 * `awards-fixture.ts` (the row itself does not carry its legal basis).
 */
export const FIXTURE_SMALL_PROCUREMENTS: Record<string, 'works' | 'other'> = {
  'fixture:2': 'other',
  'fixture:70': 'other',
  'fixture:71': 'other',
};
