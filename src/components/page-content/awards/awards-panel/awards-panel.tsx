import { Grid } from '@nativefirst/ui';
import { BuyerPanel } from './components/buyer-panel';
import { WinnerPanel } from './components/winner-panel';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { BuyerFacts, WinnerFacts } from '@/types/award';
import { shortenLegalForm } from '@/utils/shorten-legal-form';

const nameOf = ({ name, id }: { name: string | null; id: string }): string =>
  name === null ? id : shortenLegalForm({ name });

/**
 * The facts under the page's title when the address asks for one winner or one buyer: one card,
 * "At a glance". Asked for both, the two cards stand side by side, each headed by its name.
 * Nothing when neither is set.
 */
export const AwardsPanel = ({
  winner,
  buyer,
  locale,
  text,
  reportMonths,
}: {
  winner: WinnerFacts | null;
  buyer: BuyerFacts | null;
  locale: string;
  text: Dictionary['awards']['panel'];
  reportMonths: string;
}) => {
  if (winner === null && buyer === null) return null;
  const both = winner !== null && buyer !== null;
  return (
    <Grid columns={{ xs: 1, md: both ? 2 : 1 }} gap="lg">
      {winner && (
        <WinnerPanel
          title={both ? nameOf({ name: winner.name, id: winner.companyId }) : text.factsTitle}
          facts={winner}
          locale={locale}
          text={text.winner}
          reportMonths={reportMonths}
        />
      )}
      {buyer && (
        <BuyerPanel
          title={both ? nameOf({ name: buyer.name, id: buyer.authorityId }) : text.factsTitle}
          facts={buyer}
          locale={locale}
          text={text.buyer}
        />
      )}
    </Grid>
  );
};
