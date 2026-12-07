import {
  DIRECT_PROCEDURE_TYPE,
  NO_LOT_FRAMEWORK,
  VOLUNTARY_NOTICE_SUFFIX,
} from '@/constants/awards';
import type { ProcedureKind } from '@/types/award';

/*
 * The TypeScript side of the kind of procedure and of the mark "one tender in
 * a competition": `PROCEDURE_KIND`, `COUNTED_COMPETITION` and `ONE_TENDER` in
 * `src/services/awards.ts` are the SQL side, and
 * `awards-definitions-database.test.ts` checks that the two agree.
 */

/**
 * `direct` for a procedure without a call for competition, a voluntary notice,
 * or a notice that states a reason for awarding without a call (a direct award
 * justification, whatever the procedure type says), `competition` for any
 * other stated procedure type, `unstated` when the notice states none (every
 * `mk-result` and `sps-iv-result`, and a row imported before the type was kept).
 */
export const procedureKind = ({
  noticeType,
  procedureType,
  directReason,
}: {
  noticeType: string;
  procedureType: string | null;
  directReason: string | null;
}): ProcedureKind => {
  if (
    procedureType === DIRECT_PROCEDURE_TYPE ||
    noticeType.endsWith(VOLUNTARY_NOTICE_SUFFIX) ||
    directReason !== null
  )
    return 'direct';
  return procedureType === null ? 'unstated' : 'competition';
};

/**
 * A row the single-tender share is counted over: a competition that is not a
 * framework (the contract has no framework value, and the lot says `none` or
 * nothing). The Procurement Monitoring Bureau's own indicator leaves out the
 * rest.
 */
export const isCountedCompetition = ({
  kind,
  framework,
  lotFramework,
}: {
  kind: ProcedureKind;
  framework: boolean;
  lotFramework: string | null;
}): boolean =>
  kind === 'competition' &&
  !framework &&
  (lotFramework === null || lotFramework === NO_LOT_FRAMEWORK);

/** The mark "one tender in a competition": a counted competition that drew exactly one tender. */
export const isOneTender = ({
  offers,
  ...competition
}: {
  offers: number | null;
  kind: ProcedureKind;
  framework: boolean;
  lotFramework: string | null;
}): boolean => offers === 1 && isCountedCompetition(competition);
