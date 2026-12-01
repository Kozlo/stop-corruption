/**
 * One sentence in the forms a language's plural rules use (CLDR categories).
 * `one` and `other` are always there; `zero` only for a language that has it
 * (Latvian does, English does not: its 0 is `other`).
 */
export interface PluralForms {
  zero?: string;
  one: string;
  other: string;
}
