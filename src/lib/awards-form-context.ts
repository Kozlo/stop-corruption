'use client';

import { createContext } from 'react';

export interface AwardsFormState {
  /** A new query has been sent and the server is still answering. */
  pending: boolean;
  /** The form was sent and the answer has not been announced yet: focus belongs on the summary. */
  submitted: boolean;
  /** The summary has taken focus. */
  announced: () => void;
}

export const AwardsFormContext = createContext<AwardsFormState>({
  pending: false,
  submitted: false,
  announced: () => undefined,
});
