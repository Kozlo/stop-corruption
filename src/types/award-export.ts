import type { AWARD_CSV_COLUMNS } from '@/constants/award-export';

/** One column of the CSV download (see `AWARD_CSV_COLUMNS`). */
export type AwardCsvColumn = (typeof AWARD_CSV_COLUMNS)[number];
