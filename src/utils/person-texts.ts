import { classifyWinner } from '@/utils/classify-winner';
import type { Contract, Notice, Party } from '@/utils/notice-schema';
import { toSearchText } from '@/utils/search-text';

const isPerson = (party: Party): boolean => classifyWinner({ party }) === 'person';

const partiesOf = (contract: Contract): Party[] =>
  contract.winners.flatMap((winner) => winner.winnerBusinessParties);

export const wonByPerson = (contract: Contract): boolean => partiesOf(contract).some(isPerson);

/** The words of a text, as `toSearchText` writes them, without numbers and signs. */
const lettersOf = (text: string): string[] => toSearchText({ text }).match(/\p{L}+/gu) ?? [];

const SHORTEST_STEM = 3;

/** How a name begins whatever its ending: "Jānis" and "Jāņa" both "jan", "Paraugs" and "Paraugam" both "parau". */
const stemOf = (word: string): string => word.slice(0, Math.max(SHORTEST_STEM, word.length - 2));

/** What no title of a procurement may be: `isPersons(text)`. */
export interface PersonTexts {
  isPersons: (text: string) => boolean;
}

/**
 * Which texts may name a private person who won something in a procurement (N4: never stored).
 * They are the titles of those contracts and the names of the lots and the procurement they are
 * in, compared without numbers and signs, since the same words are often written on several
 * contracts; and any text with a word that begins as one of the person's names does. `notices`
 * are the notices of one procurement (one day's: it may have several).
 */
export const personTexts = ({ notices }: { notices: Notice[] }): PersonTexts => {
  const lots = notices.flatMap((notice) => notice.lots);
  const personLots = lots.filter((lot) => lot.contracts.some(wonByPerson));
  const contracts = personLots.flatMap((lot) => lot.contracts.filter(wonByPerson));
  const texts = new Set(
    [
      ...(personLots.length === 0 ? [] : notices.map((notice) => notice.name)),
      ...personLots.map((lot) => lot.name),
      ...contracts.map((contract) => contract.title),
    ].flatMap((text) => (text === null ? [] : [lettersOf(text).join(' ')]))
  );
  const stems = contracts
    .flatMap(partiesOf)
    .filter(isPerson)
    .flatMap((party) => lettersOf(party.name ?? ''))
    .filter((word) => word.length >= SHORTEST_STEM)
    .map(stemOf);
  return {
    isPersons: (text) => {
      const words = lettersOf(text);
      return (
        texts.has(words.join(' ')) ||
        words.some((word) => stems.some((stem) => word.startsWith(stem)))
      );
    },
  };
};
