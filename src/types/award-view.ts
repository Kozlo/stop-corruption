import type { AWARD_VIEW_IDS, VIEW_STRENGTHS } from '@/constants/award-views';
import type { AwardsQuery } from '@/types/award';

/** 'single' | 'repeat' | 'limit' | 'young-single' | 'direct' | 'young' | 'turnover' */
export type AwardViewId = (typeof AWARD_VIEW_IDS)[number];

/** How well tested the signal behind a view is: 'tested' | 'mixed' | 'study' | 'pattern' | 'context'. */
export type ViewStrength = (typeof VIEW_STRENGTHS)[number];

/** The filter fields a view may set: every field of the form, none of the exact ids, sort or page. */
export type ViewFilters = Partial<
  Omit<AwardsQuery, 'winnerId' | 'authorityId' | 'sort' | 'direction' | 'page'>
>;

/** A ready-made view of the list: its filters, the order it opens in, and how well tested it is. */
export interface AwardView {
  filters: ViewFilters;
  sort?: Pick<AwardsQuery, 'sort' | 'direction'>;
  strength: ViewStrength;
}

/** How many rows each ready-made view finds. */
export type ViewCounts = Record<AwardViewId, number>;
