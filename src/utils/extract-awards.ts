import { AWARD_NOTICE_TYPES, LATVIAN_ID_PATTERN } from '@/constants/import';
import { z } from 'zod';
import type { BuyerKind } from '@/types/award';
import type { AwardRecord, ExtractedDay, Replacement } from '@/types/import';
import { classifyWinner, isPersonalCode, readsAsLatvian } from '@/utils/classify-winner';
import { contractTitle } from '@/utils/contract-title';
import { feedDateToIso } from '@/utils/feed-date';
import {
  clonedSchema,
  noticeSchema,
  noticeTypeSchema,
  type Contract,
  type Lot,
  type Notice,
  type Party,
  type Winner,
} from '@/utils/notice-schema';
import { personTexts, type PersonTexts } from '@/utils/person-texts';
import { registrationNumber } from '@/utils/registration-number';
import { toSearchText } from '@/utils/search-text';

/** The longest `clonedFrom` chain seen is 10 deep; this stops a loop in bad data. */
const CHAIN_LIMIT = 100;

const isAwardType = (type: string): boolean => AWARD_NOTICE_TYPES.some((known) => known === type);

const buyerKindOf = (noticeType: string): BuyerKind => {
  if (noticeType.startsWith('mk-')) return 'project';
  return noticeType.startsWith('sps-') ? 'service' : 'public';
};

/** Every id in the chain of notices this one replaces, nearest first. */
export const replacedIds = ({ clonedFrom }: { clonedFrom: unknown }): string[] => {
  const ids: string[] = [];
  let link = clonedSchema.safeParse(clonedFrom);
  while (link.success && ids.length < CHAIN_LIMIT) {
    ids.push(link.data.identifier);
    link = clonedSchema.safeParse(link.data.clonedFrom);
  }
  return ids;
};

interface Context {
  notice: Notice;
  lot: Lot;
  contract: Contract;
  winner: Winner;
  day: string;
  /** The texts that no title may be, of the notice's whole procurement. */
  persons: PersonTexts;
}

/** The winner's own price; a zero is the buyer's way of saying it is not known. */
const priceOf = (winner: Winner): number | null =>
  winner.tenderValue !== null && winner.tenderValue > 0 ? winner.tenderValue : null;

/** A framework agreement has a ceiling for all suppliers, not a price for this one. */
const isFramework = ({ winner, contract }: Pick<Context, 'winner' | 'contract'>): boolean =>
  priceOf(winner) === null &&
  (contract.frameworkEstimatedValue !== null || contract.frameworkMaximumValue !== null);

const isCancelled = (contract: Contract): boolean =>
  contract.status === 'canceled' || contract.status === 'cancelled';

/** The winner's number as it is stored: a Latvian one as its digits, another country's as it is written. */
const numberOf = ({ companyId: id, countryCode }: Party): string | null => {
  if (id === null || id === '') return null;
  return readsAsLatvian({ countryCode }) ? registrationNumber({ id }) : id;
};

/** The id and name of the winner: both null for a person, who is never stored (N4). */
const winnerIdentity = ({ party, kind }: { party: Party; kind: AwardRecord['winnerKind'] }) =>
  kind === 'person'
    ? { winnerName: null, winnerSearch: null, winnerCompanyId: null }
    : {
        winnerName: party.name,
        winnerSearch: party.name === null ? null : toSearchText({ text: party.name }),
        winnerCompanyId: numberOf(party),
      };

/** The buyer; a private person (a `mk` notice's funding recipient) is never stored (N4). */
const authorityOf = (notice: Notice) => {
  const { name, identifier, personType } = notice.organizationData;
  if (personType === 'natural' || isPersonalCode({ id: identifier })) {
    return { authorityName: null, authoritySearch: null, authorityId: null };
  }
  return {
    authorityName: name,
    authoritySearch: toSearchText({ text: name }),
    authorityId: identifier === null ? null : registrationNumber({ id: identifier }),
  };
};

/** What the contract is for, and as a search matches it; null where the buyer is a private person (N4). */
const titleOf = ({ notice, lot, contract, persons }: Omit<Context, 'winner' | 'day'>) => {
  const title =
    authorityOf(notice).authorityName === null ? null : contractTitle({ lot, contract, persons });
  return { title, titleSearch: title === null ? null : toSearchText({ text: title }) };
};

/** The procedure's side facts: each is null when the notice does not state it. */
const procedureFacts = ({
  notice,
  lot,
  contract,
}: Pick<Context, 'notice' | 'lot' | 'contract'>) => ({
  procedureType: notice.tenderingProcess.procedureType,
  legalBasis: notice.procedureLegalBasis,
  directReason: notice.tenderingProcess.directAwardJustificationCode,
  nature: notice.procurementProject.mainNatureType,
  cpv: notice.cpvType,
  priceOnly: lot.criterion,
  lotFramework: lot.tenderingProcess.frameworkAgreement,
  concluded: feedDateToIso({ text: contract.conclusionDate }),
  contractStart: feedDateToIso({ text: contract.durationStartDate }),
  contractEnd: feedDateToIso({ text: contract.durationEndDate }),
});

const buildRow = ({ context, party, index }: { context: Context; party: Party; index: number }) => {
  const { notice, lot, contract, winner, day, persons } = context;
  const kind = classifyWinner({ party });
  const row: AwardRecord = {
    id: `${notice.identifier}:${lot.id}:${contract.id}:${winner.id}:${index}`,
    noticeId: notice.identifier,
    procedureId: notice.procurementProcedureIdentifier,
    noticeType: notice.noticeType,
    day,
    decided: feedDateToIso({ text: lot.result.decisionDate }),
    ...authorityOf(notice),
    buyerKind: buyerKindOf(notice.noticeType),
    ...winnerIdentity({ party, kind }),
    winnerKind: kind,
    price: priceOf(winner),
    framework: isFramework({ winner, contract }),
    offers: lot.tenderingProcess.receivedSubmissionsStatistics.receivedNumberOfOffers,
    euFunded: lot.tenderingTerms.isEuFunded,
    cancelled: isCancelled(contract),
    eisUrl: contract.url,
    lowestOffer: lot.tenderingProcess.tenderValueLowest,
    highestOffer: lot.tenderingProcess.tenderValueHighest,
    parties: winner.winnerBusinessParties.length,
    ...procedureFacts({ notice, lot, contract }),
    ...titleOf({ notice, lot, contract, persons }),
  };
  return row;
};

const rowsOfWinner = (context: Context): AwardRecord[] =>
  context.winner.winnerBusinessParties.map((party, index) => buildRow({ context, party, index }));

const rowsOfContract = (context: Omit<Context, 'winner'>): AwardRecord[] =>
  context.contract.winners.flatMap((winner) => rowsOfWinner({ ...context, winner }));

const rowsOfNotice = (context: Pick<Context, 'notice' | 'day' | 'persons'>): AwardRecord[] =>
  context.notice.lots.flatMap((lot) =>
    lot.contracts.flatMap((contract) => rowsOfContract({ ...context, lot, contract }))
  );

/** A procurement may have several notices in a day, one for each lot: they are read together. */
const procurementOf = (notice: Notice): string =>
  notice.procurementProcedureIdentifier ?? notice.identifier;

const byProcurement = (notices: Notice[]): Notice[][] => {
  const groups = new Map<string, Notice[]>();
  for (const notice of notices) {
    const key = procurementOf(notice);
    groups.set(key, [...(groups.get(key) ?? []), notice]);
  }
  return [...groups.values()];
};

const rowsOfDay = ({ notices, day }: { notices: Notice[]; day: string }): AwardRecord[] =>
  byProcurement(notices).flatMap((together) => {
    const persons = personTexts({ notices: together });
    return together.flatMap((notice) => rowsOfNotice({ notice, day, persons }));
  });

const replacementsOf = (notice: Notice): Replacement[] =>
  replacedIds({ clonedFrom: notice.clonedFrom }).map((oldNoticeId) => ({
    oldNoticeId,
    newNoticeId: notice.identifier,
  }));

/** An award notice parsed in full; a notice of another type is left unread. */
const readAward = (raw: unknown): Notice | null => {
  const type = noticeTypeSchema.safeParse(raw);
  return type.success && isAwardType(type.data.noticeType) ? noticeSchema.parse(raw) : null;
};

/** Each id once, in first-seen order. */
const unique = <T>(items: T[]): T[] => [...new Set(items)];

interface Read {
  notices: Notice[];
  skipped: number;
  skipReason: string | null;
}

const describe = (error: unknown): string =>
  error instanceof z.ZodError
    ? error.issues
        .slice(0, 2)
        .map((issue) => `${issue.path.join('.')} ${issue.message}`)
        .join('; ')
    : 'unreadable';

/** The award notices of a file; one that cannot be read is counted and left out, not allowed to fail the day. */
const readAwards = ({ notices, day }: { notices: unknown[]; day: string }): Read => {
  const read: Read = { notices: [], skipped: 0, skipReason: null };
  notices.forEach((raw, position) => {
    try {
      const notice = readAward(raw);
      if (notice !== null) read.notices.push(notice);
    } catch (error) {
      read.skipped += 1;
      read.skipReason ??= `notice ${position} of ${day}: ${describe(error)}`;
    }
  });
  return read;
};

/**
 * One day file's award notices as rows, the replacements they state and the
 * company ids that won. Pure: no clock, no network, no database. An award
 * notice that does not have the shape the feed documents is skipped and
 * counted (`skipped`, `skipReason`): the other notices of the day still count.
 *
 * Where two rows share an id (the same party twice in one contract), the last
 * one stays.
 */
export const extractDay = ({ notices, day }: { notices: unknown[]; day: string }): ExtractedDay => {
  const { notices: awardNotices, skipped, skipReason } = readAwards({ notices, day });
  const byId = new Map(rowsOfDay({ notices: awardNotices, day }).map((row) => [row.id, row]));
  const awards = [...byId.values()];
  const companyIds = unique(
    awards
      .filter((row) => row.winnerKind === 'company' && row.winnerCompanyId !== null)
      .map((row) => row.winnerCompanyId ?? '')
      .filter((id) => LATVIAN_ID_PATTERN.test(id))
  );
  return {
    notices: awardNotices.length,
    awards,
    replacements: awardNotices.flatMap(replacementsOf),
    companyIds,
    skipped,
    skipReason,
  };
};
