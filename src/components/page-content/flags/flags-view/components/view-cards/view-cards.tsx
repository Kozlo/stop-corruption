import type { ReactNode } from 'react';
import { Grid } from '@nativefirst/ui';
import { ViewCard } from './components/view-card';
import { AWARD_VIEW_IDS } from '@/constants/award-views';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { AwardViewId } from '@/types/award-view';
import { AWARD_VIEWS } from '@/utils/award-view';

/**
 * Every ready-made view as a card, in the order of `AWARD_VIEW_IDS`, each with
 * its way to the list (`actions`: the page's, so that a count can load behind
 * a boundary while the card is drawn).
 */
export const ViewCards = ({
  actions,
  text,
}: {
  actions: Record<AwardViewId, ReactNode>;
  text: Dictionary['views'];
}) => (
  <Grid columns={{ xs: 1, md: 2 }} gap="lg">
    {AWARD_VIEW_IDS.map((id) => (
      <ViewCard
        key={id}
        id={id}
        strength={AWARD_VIEWS[id].strength}
        action={actions[id]}
        text={text}
      />
    ))}
  </Grid>
);
