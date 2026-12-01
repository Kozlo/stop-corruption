const LEGAL_FORMS: Array<[RegExp, string]> = [
  [/^Valsts sabiedrība ar ierobežotu atbildību\s*/i, 'VSIA '],
  [/^Sabiedrība ar ierobežotu atbildību\s*/i, 'SIA '],
  [/^Akciju sabiedrība\s*/i, 'AS '],
  [/^Pilnsabiedrība\s*/i, 'PS '],
];

/**
 * A Latvian company name with its legal form in the usual short form
 * (`Sabiedrība ar ierobežotu atbildību "X"` becomes `SIA "X"`). The full
 * name is still what a search reads; this is for display only.
 */
export const shortenLegalForm = ({ name }: { name: string }): string =>
  LEGAL_FORMS.reduce((text, [form, short]) => text.replace(form, short), name).trim();
