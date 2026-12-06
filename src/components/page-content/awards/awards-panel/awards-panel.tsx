import { Stack } from '@nativefirst/ui';
import { BuyerPanel } from './components/buyer-panel';
import { WinnerPanel } from './components/winner-panel';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { BuyerFacts, WinnerFacts } from '@/types/award';

/**
 * What the page shows above the list when it is asked for one winner or one
 * buyer (or both): a panel for each. Nothing when neither is set.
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
  return (
    <Stack gap="md">
      {winner && (
        <WinnerPanel
          facts={winner}
          locale={locale}
          text={text.winner}
          reportMonths={reportMonths}
        />
      )}
      {buyer && <BuyerPanel facts={buyer} locale={locale} text={text.buyer} />}
    </Stack>
  );
};
