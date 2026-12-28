import { classifyWinner, isPersonalCode } from '@/utils/classify-winner';
import type { Contract, Lot, Notice } from '@/utils/notice-schema';
import { toSearchText } from '@/utils/search-text';

/**
 * How the words begin (as `toSearchText` writes them) that say only that there is a contract:
 * "contract", "purchase", "framework agreement", "decision", "part", "number", "not stated".
 */
const ONLY_A_CONTRACT =
  'ligum|iepirkum|visparig|vienosan|nosleg|protokol|lemum|dala|numur|nav$|contract|agreement';

/**
 * And those that say little more: "delivery", "service", "works", "goods", "provision", "order",
 * "public", "state", "concerning". About one title in eight is made of nothing else.
 */
const SAYS_LITTLE =
  'piegad|pakalpojum|paklapojum|uznemum|darbuznem|buvdarb|pirkum|prec|sniegsan|veiksan|pasutij|publisk|valsts|attiecin';

const NAMES_NOTHING = new RegExp(`^(?:${ONLY_A_CONTRACT})`);
const SAYS_NOTHING = new RegExp(`^(?:${ONLY_A_CONTRACT}|${SAYS_LITTLE})`);

/** The number of a contract and the letters of it: `Nr. ABC 2025/42`. */
const NUMBER = /(?<!\p{L})nr\.?\s*\S+/gu;

/** The words of a text that are not a number or a code. */
const wordsOf = (text: string): string[] =>
  toSearchText({ text })
    .replace(NUMBER, ' ')
    .split(' ')
    .filter((part) => !/\d/.test(part))
    .flatMap((part) => part.match(/\p{L}+/gu) ?? []);

/** It says what is bought: "Supply of apples". */
const saysSomething = (text: string): boolean =>
  wordsOf(text).some((word) => word.length >= 4 && !SAYS_NOTHING.test(word));

/** It says at least a kind of thing: "Works", "IT services". */
const namesSomething = (text: string): boolean =>
  wordsOf(text).some((word) => word.length >= 2 && !NAMES_NOTHING.test(word));

const wonByPerson = (contract: Contract): boolean =>
  contract.winners.some((winner) =>
    winner.winnerBusinessParties.some((party) => classifyWinner({ party }) === 'person')
  );

/**
 * The texts that are about something a private person won, as `toSearchText` writes them: the
 * titles of those contracts, and the names of the lots and the procurements they are in. A text
 * can name the person (N4: never stored), and the same words are often written on several
 * contracts. `notices` are the notices of one procurement (one day's: it may have several).
 */
export const personTexts = ({ notices }: { notices: Notice[] }): Set<string> => {
  const lots = notices.flatMap((notice) => notice.lots);
  const personLots = lots.filter((lot) => lot.contracts.some(wonByPerson));
  const texts = [
    ...(personLots.length === 0 ? [] : notices.map((notice) => notice.name)),
    ...personLots.map((lot) => lot.name),
    ...personLots.flatMap((lot) => lot.contracts.filter(wonByPerson)).map((one) => one.title),
  ];
  return new Set(texts.flatMap((text) => (text === null ? [] : [toSearchText({ text })])));
};

/**
 * What a contract is for, in the buyer's own words: its title, or the name of its lot when the
 * title says nothing ("Contract No. 5"), or else the procurement's. Where all three say little,
 * the first that names a kind of thing; null when none does.
 *
 * Null for a contract that a private person won, and none of `personTexts` nor a text with a
 * personal code in it is used (N4). The buyer who is a person is left to the caller.
 */
export const contractTitle = ({
  notice,
  lot,
  contract,
  refused,
}: {
  notice: Notice;
  lot: Lot;
  contract: Contract;
  /** `personTexts` of the procurement. */
  refused: ReadonlySet<string>;
}): string | null => {
  if (wonByPerson(contract)) return null;
  const texts = [contract.title, lot.name, notice.name]
    .filter((text) => text !== null)
    .filter((text) => !isPersonalCode({ id: text }) && !refused.has(toSearchText({ text })));
  const found = texts.find(saysSomething) ?? texts.find(namesSomething);
  return found?.replace(/\s+/g, ' ') ?? null;
};
