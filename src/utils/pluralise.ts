import type { PluralForms } from '@/types/i18n';
import { formatMessage } from '@/utils/format-message';

/** Picks the sentence for a count in the language's own plural rules, and fills in `{count}`. */
export const pluralise = ({
  forms,
  count,
  locale,
}: {
  forms: PluralForms;
  count: number;
  locale: string;
}): string => {
  const category = new Intl.PluralRules(locale).select(count);
  const byCategory: Partial<Record<Intl.LDMLPluralRule, string>> = {
    zero: forms.zero,
    one: forms.one,
    few: forms.few,
    many: forms.many,
  };
  return formatMessage({ template: byCategory[category] ?? forms.other, values: { count } });
};
