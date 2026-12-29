import { z } from 'zod';

/** Absent and null are one thing here: null. */
const orNull = <T extends z.ZodType>(schema: T) =>
  schema.nullish().transform((value): z.output<T> | null => value ?? null);

/** A money amount or a count: a number, or text of one. Anything else is no value. */
const amount = z
  .union([z.number(), z.string()])
  .nullish()
  .catch(null)
  .transform((value): number | null => {
    const number = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
    return typeof number === 'number' && Number.isFinite(number) ? number : null;
  });

const text = orNull(z.string().transform((value) => value.trim()));

/**
 * A side fact stated as text: trimmed, without control characters (Postgres stores no NUL), and an empty text, another shape or
 * nothing is null. It accepts any input, so a side fact never costs a notice.
 */
const sideText = z
  .unknown()
  .optional()
  .transform((value): string | null => {
    const trimmed = typeof value === 'string' ? value.replace(/\p{Cc}+/gu, ' ').trim() : '';
    return trimmed === '' ? null : trimmed;
  });

const statesPriceOnly = (entry: unknown): boolean =>
  typeof entry === 'object' &&
  entry !== null &&
  'winnerCriterionOnlyPrice' in entry &&
  entry.winnerCriterionOnlyPrice === true;

const isPriceCriterion = (entry: unknown): boolean =>
  typeof entry === 'object' &&
  entry !== null &&
  'winnerCriterionType' in entry &&
  entry.winnerCriterionType === 'price';

/**
 * Whether price was the lot's only award criterion, from its `criterion` list.
 * True when an entry says so (`winnerCriterionOnlyPrice`), or when every entry
 * is a price criterion: a year of notices has about 370 lots whose one
 * criterion is the price ("Cena") with the flag left false. False when the
 * list has entries and neither holds; null when it is empty or not a list
 * (the feed writes `{}` too).
 */
const priceOnly = z
  .unknown()
  .optional()
  .transform((value): boolean | null =>
    Array.isArray(value) && value.length > 0
      ? value.some(statesPriceOnly) || value.every(isPriceCriterion)
      : null
  );

/** A list; the feed writes an empty object where there is nothing (`contracts: {}`). */
const listOf = <T extends z.ZodType>(item: T) =>
  z
    .union([z.array(item), z.object({}).transform((): z.output<T>[] => [])])
    .nullish()
    .transform((value): z.output<T>[] => value ?? []);

const partySchema = z.object({
  name: text,
  companyId: text,
  countryCode: text,
  isNaturalPerson: z
    .boolean()
    .nullish()
    .transform((value) => value === true),
});

const winnerSchema = z.object({
  id: z.number(),
  tenderValue: amount,
  winnerBusinessParties: listOf(partySchema),
});

const contractSchema = z.object({
  id: z.number(),
  title: sideText,
  status: text,
  url: text,
  frameworkEstimatedValue: amount,
  frameworkMaximumValue: amount,
  winners: listOf(winnerSchema),
  /** The three days of the contract, as the feed writes them (`dd/mm/yyyy`). */
  conclusionDate: sideText,
  durationStartDate: sideText,
  durationEndDate: sideText,
});

/** `catch`: a lot's side facts may be an empty list or another shape; they are then not known. */
const lotSchema = z.object({
  id: z.number(),
  name: sideText,
  result: z.object({ decisionDate: text }).catch({ decisionDate: null }),
  tenderingProcess: z
    .object({
      tenderValueLowest: amount,
      tenderValueHighest: amount,
      receivedSubmissionsStatistics: z
        .object({ receivedNumberOfOffers: amount })
        .catch({ receivedNumberOfOffers: null }),
      frameworkAgreement: sideText,
    })
    .catch({
      tenderValueLowest: null,
      tenderValueHighest: null,
      receivedSubmissionsStatistics: { receivedNumberOfOffers: null },
      frameworkAgreement: null,
    }),
  tenderingTerms: z.object({ isEuFunded: orNull(z.boolean()) }).catch({ isEuFunded: null }),
  /** Read as whether price was the only criterion (`priceOnly`), not kept as a list. */
  criterion: priceOnly,
  contracts: listOf(contractSchema),
});

/** What Postgres reads as a `uuid`. */
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const uuid = z.string().regex(UUID);

export const noticeSchema = z.object({
  identifier: uuid,
  procurementProcedureIdentifier: orNull(z.string().regex(UUID).catch('')).transform((value) =>
    value === '' ? null : value
  ),
  noticeType: z.string(),
  /** The procurement's own name: only to tell which titles may name a person (`personTexts`). */
  name: sideText,
  organizationData: z.object({
    name: z.string(),
    identifier: text,
    personType: text,
  }),
  lots: listOf(lotSchema),
  clonedFrom: z.unknown().optional(),
  // The procedure's side facts. The feed writes `[]` where an object is
  // expected, or nothing: each is then null, and the notice is still read.
  procedureLegalBasis: sideText,
  cpvType: sideText,
  tenderingProcess: z
    .object({ procedureType: sideText, directAwardJustificationCode: sideText })
    .catch({ procedureType: null, directAwardJustificationCode: null }),
  procurementProject: z.object({ mainNatureType: sideText }).catch({ mainNatureType: null }),
});

/** Just enough to tell whether a notice is an award, before reading the rest of it. */
export const noticeTypeSchema = z.object({ noticeType: z.string() });

/** One link of the `clonedFrom` chain: the replaced notice, which may itself replace another. */
export const clonedSchema = z.object({
  identifier: z.string(),
  clonedFrom: z.unknown().optional(),
});

export type Notice = z.output<typeof noticeSchema>;
export type Lot = Notice['lots'][number];
export type Contract = Lot['contracts'][number];
export type Winner = Contract['winners'][number];
export type Party = Winner['winnerBusinessParties'][number];
