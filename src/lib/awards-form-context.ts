'use client';

import { createContext } from 'react';

/** Whether the list's form has sent a new query that the server is still answering. */
export const AwardsFormContext = createContext(false);
