'use client';

import { createContext } from 'react';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { Locale } from '@/lib/i18n/locales';

/**
 * The few sentences that pages with no props (loading, error, not found) show.
 * The locale layout puts them here; the rest of the dictionary stays on the server.
 */
export interface Messages {
  locale: Locale;
  status: Dictionary['status'];
}

export const MessagesContext = createContext<Messages | null>(null);
