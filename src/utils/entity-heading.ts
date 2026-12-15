import type { BuyerFacts, WinnerFacts } from '@/types/award';
import { formatMessage } from '@/utils/format-message';
import { shortenLegalForm } from '@/utils/shorten-legal-form';

export interface EntityHeadingText {
  /** Under a company's name. */
  company: string;
  /** Under a buyer's name. */
  buyer: string;
  /** The title when both are asked for: `{winner} and {buyer}`. */
  between: string;
  /** Under that title. */
  betweenDescription: string;
}

export interface EntityHeading {
  /** The page's `<h1>`: the name, or the number when the list holds no name. */
  title: string;
  description: string;
}

const winnerName = ({ winner }: { winner: WinnerFacts }): string =>
  winner.name === null ? winner.companyId : shortenLegalForm({ name: winner.name });

const buyerName = ({ buyer }: { buyer: BuyerFacts }): string =>
  buyer.name === null ? buyer.authorityId : shortenLegalForm({ name: buyer.name });

/**
 * What the list page is titled when the address asks for one company, one buyer or both: the
 * name in place of "Awarded contracts", so the page reads as that company's or that buyer's.
 * `null` when it asks for neither (the list's own title stays).
 */
export const entityHeading = ({
  winner,
  buyer,
  text,
}: {
  winner: WinnerFacts | null;
  buyer: BuyerFacts | null;
  text: EntityHeadingText;
}): EntityHeading | null => {
  if (winner !== null && buyer !== null) {
    return {
      title: formatMessage({
        template: text.between,
        values: { winner: winnerName({ winner }), buyer: buyerName({ buyer }) },
      }),
      description: text.betweenDescription,
    };
  }
  if (winner !== null) return { title: winnerName({ winner }), description: text.company };
  if (buyer !== null) return { title: buyerName({ buyer }), description: text.buyer };
  return null;
};
