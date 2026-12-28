import { classifyWinner, isPersonalCode } from '@/utils/classify-winner';
import type { Contract, Lot, Notice } from '@/utils/notice-schema';
import { toSearchText } from '@/utils/search-text';

/**
 * How the words begin (as `toSearchText` writes them) that say only that there is a contract, or
 * which part of one: "contract", "purchase", "delivery", "service", "works", "framework
 * agreement", "goods", "part", "state". About one title in eight is made of nothing else.
 */
const SAYS_NOTHING =
  /^(?:ligum|iepirkum|piegad|pakalpojum|uznemum|darbuznem|buvdarb|pirkum|visparig|vienosan|noslegt|protokol|lemum|prec|dala|valsts|contract|agreement)/;

/** The number of a contract and the words of it: `Nr. ABC 2025/42`. */
const NUMBER = /(?<!\p{L})nr\.?\s*\S+/gu;

const SHORTEST_WORD = 4;

/** Whether a text says what is bought: it has a word that is not a number, a code or one of the above. */
const saysSomething = (text: string): boolean =>
  toSearchText({ text })
    .replace(NUMBER, ' ')
    .split(' ')
    .filter((part) => !/\d/.test(part))
    .flatMap((part) => part.match(/\p{L}+/gu) ?? [])
    .some((word) => word.length >= SHORTEST_WORD && !SAYS_NOTHING.test(word));

const wonByPerson = (contracts: Contract[]): boolean =>
  contracts.some((contract) =>
    contract.winners.some((winner) =>
      winner.winnerBusinessParties.some((party) => classifyWinner({ party }) === 'person')
    )
  );

/**
 * What a contract is for, in the buyer's own words: its title, or the name of its lot when the
 * title says nothing ("Contract No. 5"), or else the procurement's. Null when none of them does.
 *
 * A title can name the private person who won (N4: never stored). So a text is not used when a
 * person won any of the contracts it is written about: the contract itself, any of its lot, any of
 * the notice. Nor is one with a personal code in it. The buyer who is a person is left to the caller.
 */
export const contractTitle = ({
  notice,
  lot,
  contract,
}: {
  notice: Notice;
  lot: Lot;
  contract: Contract;
}): string | null => {
  const texts = [
    { text: contract.title, about: [contract] },
    { text: lot.name, about: lot.contracts },
    { text: notice.name, about: notice.lots.flatMap((one) => one.contracts) },
  ];
  const found = texts.find(
    ({ text, about }) =>
      text !== null && saysSomething(text) && !isPersonalCode({ id: text }) && !wonByPerson(about)
  );
  return found?.text?.replace(/\s+/g, ' ') ?? null;
};
