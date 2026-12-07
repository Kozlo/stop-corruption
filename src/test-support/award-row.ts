import type { AwardRow } from '@/types/award';

/** One award row for a component test: every value made up (a company called "Paraugs", a buyer called "Parauga pašvaldība"), any of them replaced by `overrides`. */
export const makeAwardRow = (overrides: Partial<AwardRow> = {}): AwardRow => ({
  id: 'a1',
  winnerName: 'Sabiedrība ar ierobežotu atbildību "Paraugs"',
  winnerCompanyId: '40003000001',
  winnerKind: 'company',
  registered: '2020-01-15',
  ageDays: null,
  authorityName: 'Parauga pašvaldība',
  authorityId: '90000000001',
  buyerKind: 'public',
  price: 8200,
  framework: false,
  offers: 3,
  decided: '2026-01-20',
  eisUrl: 'https://eis.example/tender/1',
  parties: 1,
  reportPeriodStart: null,
  reportPeriodEnd: null,
  turnover: null,
  employees: null,
  comparable: false,
  procedureKind: 'competition',
  oneTender: false,
  termDays: null,
  ...overrides,
});
