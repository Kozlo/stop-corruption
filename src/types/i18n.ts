/**
 * One sentence in the forms a language's plural rules use (CLDR categories).
 * `one` and `other` are always there; `zero` only for a language that has it
 * (Latvian does, English does not: its 0 is `other`), `few` and `many` only for
 * a language that has them (Russian: 2 to 4 is `few`, 5 to 20 is `many`).
 */
export interface PluralForms {
  zero?: string;
  one: string;
  few?: string;
  many?: string;
  other: string;
}
