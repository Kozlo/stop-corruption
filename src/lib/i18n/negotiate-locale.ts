import { DEFAULT_LOCALE, isLocale, type Locale } from '@/lib/i18n/locales';

interface LanguagePreference {
  language: string;
  quality: number;
}

const parsePreference = (entry: string): LanguagePreference => {
  const [tag = '', ...parameters] = entry.split(';');
  const weight = parameters.map((parameter) => parameter.trim()).find((p) => p.startsWith('q='));
  const quality = weight ? Number(weight.slice(2)) : 1;
  return {
    language: tag.trim().toLowerCase().split('-')[0] ?? '',
    quality: Number.isNaN(quality) ? 0 : quality,
  };
};

/** The best supported language for an `Accept-Language` header: `lv,en;q=0.5` gives `lv`. */
export const negotiateLocale = ({ header }: { header: string | null }): Locale => {
  const preferred = (header ?? '')
    .split(',')
    .map(parsePreference)
    .filter(({ quality }) => quality > 0)
    .sort((first, second) => second.quality - first.quality)
    .map(({ language }) => language);
  return preferred.find(isLocale) ?? DEFAULT_LOCALE;
};
