import 'server-only';
import { TOP_WINNERS_SHOWN } from '@/constants/awards';
import type { AwardRow, TopWinner } from '@/types/award';

/** Who won most often in one buyer's made-up rows (newest first), as `loadBuyerPanel` counts them. */
export const topWinnersOf = ({ rows }: { rows: AwardRow[] }): TopWinner[] => {
  const byKey = new Map<string, TopWinner>();
  for (const row of rows) {
    const key = row.winnerKind === 'person' ? null : (row.winnerCompanyId ?? row.winnerName);
    if (key === null) continue;
    const known = byKey.get(key) ?? { companyId: row.winnerCompanyId, name: null, contracts: 0 };
    byKey.set(key, {
      ...known,
      name: known.name ?? row.winnerName,
      contracts: known.contracts + 1,
    });
  }
  return [...byKey]
    .filter(([, winner]) => winner.contracts > 1)
    .sort(([a, first], [b, second]) => second.contracts - first.contracts || a.localeCompare(b))
    .slice(0, TOP_WINNERS_SHOWN)
    .map(([, winner]) => winner);
};
