'use client';

import NextLink from 'next/link';
import type { ReactNode } from 'react';
import { Toaster, TopLayer, UiProvider, type UiLabels } from '@nativefirst/ui';
import { SITE_SCHEME, siteTheme } from '@/lib/site-theme';

/** The design system's provider: the theme, the colour scheme, the router's link and the translated labels. */
export const AppProviders = ({
  children,
  labels,
}: {
  children: ReactNode;
  labels?: Partial<UiLabels>;
}) => (
  <UiProvider theme={siteTheme} scheme={SITE_SCHEME} linkComponent={NextLink} labels={labels}>
    {children}
    <TopLayer>
      <Toaster />
    </TopLayer>
  </UiProvider>
);
