import {
  AT_LIMIT_PERCENT,
  SMALL_PROCUREMENT_BASIS,
  SMALL_PROCUREMENT_LIMITS,
} from '@/constants/awards';

/*
 * The TypeScript side of the mark "at the limit": `AT_LIMIT` in
 * `src/services/awards.ts` is the SQL side, and
 * `awards-definitions-database.test.ts` checks that the two agree.
 */

/** The limit below which a small procurement of this nature is allowed; null when the nature is not stated. */
export const smallProcurementLimit = ({ nature }: { nature: string | null }): number | null => {
  if (nature === null) return null;
  return nature === 'works' ? SMALL_PROCUREMENT_LIMITS.works : SMALL_PROCUREMENT_LIMITS.other;
};

/**
 * A small procurement (legal basis `law-9`) whose price is at least 95% of the
 * limit for its nature: multiplied on both sides, never divided. A row with no
 * price or no stated nature is not marked.
 */
export const isAtSmallLimit = ({
  legalBasis,
  nature,
  price,
}: {
  legalBasis: string | null;
  nature: string | null;
  price: number | null;
}): boolean => {
  const limit = smallProcurementLimit({ nature });
  if (legalBasis !== SMALL_PROCUREMENT_BASIS || limit === null || price === null) return false;
  return price * 100 >= limit * AT_LIMIT_PERCENT;
};
