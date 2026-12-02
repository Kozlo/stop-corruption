'use client';

import NextLink from 'next/link';
import type { ReactNode } from 'react';
import { Toaster, TopLayer, UiProvider, type UiLabels } from '@nativefirst/ui';
import { base } from '@nativefirst/ui/tokens';

/** The design system's provider: the theme, the colour scheme, the router's link and the translated labels. */
export const AppProviders = ({
  children,
  labels,
}: {
  children: ReactNode;
  labels?: Partial<UiLabels>;
}) => (
  <UiProvider theme={base} scheme="auto" linkComponent={NextLink} labels={labels}>
    {children}
    <TopLayer>
      <Toaster />
    </TopLayer>
  </UiProvider>
);
