import { connection } from 'next/server';
import { AwardsPanel } from '@/components/page-content/awards/awards-panel';
import { AwardsView } from '@/components/page-content/awards/awards-view';
import { getCpvNames } from '@/lib/cpv/cpv-names';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import type { Locale } from '@/lib/i18n/locales';
import { getAwardsPage } from '@/services/awards';
import { getEntityPanels } from '@/services/awards-panels';
import { getLastImportedDay } from '@/services/import-status';
import type { AwardsQuery } from '@/types/award';
import { todayInRiga } from '@/utils/data-freshness';
import { entityHeading } from '@/utils/entity-heading';

/** The list with its data: the body of the list's own page and of one company's or buyer's (`of/`). */
export const AwardsList = async ({ locale, query }: { locale: Locale; query: AwardsQuery }) => {
  const [{ awards, frame, views, download }, cpvNames, result, importedDay, panels] =
    await Promise.all([
      getDictionary(locale),
      getCpvNames(locale),
      getAwardsPage({ query }),
      getLastImportedDay(),
      getEntityPanels({ winnerId: query.winnerId, authorityId: query.authorityId }),
    ]);
  // Today is the one value here that is not the same for every visitor and every query: Next's
  // runtime prerender of this page (Partial Prefetching) has the address's parameters but no
  // clock, and `new Date()` before this call is reported as an error on every visit.
  await connection();
  const today = todayInRiga({ now: new Date() });
  return (
    <AwardsView
      locale={locale}
      text={awards}
      views={views}
      download={download}
      externalLabel={frame.externalLabel}
      cpvNames={cpvNames}
      query={query}
      result={result}
      importedDay={importedDay}
      today={today}
      entity={entityHeading({ ...panels, text: awards.entity })}
      panel={
        <AwardsPanel
          winner={panels.winner}
          buyer={panels.buyer}
          locale={locale}
          text={awards.panel}
          reportMonths={awards.table.reportMonths}
        />
      }
    />
  );
};
