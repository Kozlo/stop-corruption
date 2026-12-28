import { isPersonalCode } from '@/utils/classify-winner';
import type { Contract, Lot } from '@/utils/notice-schema';
import { wonByPerson, type PersonTexts } from '@/utils/person-texts';
import { toSearchText } from '@/utils/search-text';

/** Whole words that say nothing: the small ones, a company's form, "of the year", "not stated". */
const FILLER = new Set(
  'ar bez kas lidz no par pec pie starp un uz vai as sia vas vsia gada gadu gads gadam nav'.split(
    ' '
  )
);

/**
 * How the words begin (as `toSearchText` writes them) that say only that there is a contract:
 * "contract", "purchase", "framework agreement", "decision", "annex", "part", "number", the months.
 */
const ONLY_A_CONTRACT =
  'ligum|iepirkum|visparig|vienosan|nosleg|protokol|lemum|pielikum|dal(?:a|as|u|am|ai)$|numur|contract|agreement|janvar|februar|mart|april|maij|junij|julij|august|septembr|oktobr|novembr|decembr';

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

/** A number before a word, with or without a space: `1.daļa-Santehnika`. */
const NUMBER_BEFORE = /\d+\./g;

const ROMAN_NUMBER = /^[ivx]+$/;

/** The words of three letters that say what is bought: building, buildings, eggs, berries, well, beer. */
const SHORT_THINGS = new Set(['eka', 'eku', 'olu', 'ogu', 'aku', 'alu']);

/** The words of a text that are not a number, a code or a filler. */
const wordsOf = (text: string): string[] =>
  toSearchText({ text })
    .replace(NUMBER, ' ')
    .replace(NUMBER_BEFORE, ' ')
    .split(' ')
    .filter((part) => !/\d/.test(part))
    .flatMap((part) => part.match(/\p{L}+/gu) ?? [])
    .filter((word) => !FILLER.has(word) && !ROMAN_NUMBER.test(word));

/** It says what is bought: "Supply of eggs" (`Olu piegāde`). */
const saysSomething = (text: string): boolean =>
  wordsOf(text).some(
    (word) => SHORT_THINGS.has(word) || (word.length >= 4 && !SAYS_NOTHING.test(word))
  );

/** It says at least a kind of thing: "Works", "IT services". */
const namesSomething = (text: string): boolean =>
  wordsOf(text).some((word) => word.length >= 2 && !NAMES_NOTHING.test(word));

/**
 * What a contract is for, in the buyer's own words: its title, or the name of its lot when the
 * title says nothing ("Contract No. 5"). Where both say little, the first that names a kind of
 * thing; null when neither does. The procurement's name is not used: it can cover a contract of
 * a private person that is published on another day.
 *
 * Null for a contract that a private person won, and no text that may name one (`personTexts`) or
 * has a personal code in it is used (N4). The buyer who is a person is left to the caller.
 */
export const contractTitle = ({
  lot,
  contract,
  persons,
}: {
  lot: Lot;
  contract: Contract;
  /** Of the whole procurement. */
  persons: PersonTexts;
}): string | null => {
  if (wonByPerson(contract)) return null;
  const texts = [contract.title, lot.name]
    .filter((text) => text !== null)
    .filter((text) => !isPersonalCode({ id: text }) && !persons.isPersons(text));
  const found = texts.find(saysSomething) ?? texts.find(namesSomething);
  return found?.replace(/\s+/g, ' ') ?? null;
};
