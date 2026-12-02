'use client';

import '@nativefirst/ui/styles.css';
import '@/app/globals.css';
import { Button, StatusPage } from '@nativefirst/ui';
import { AppProviders } from '@/components/providers/app-providers';

/** Shown when the root layout itself fails, so no dictionary is available: English, and no header. */
export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="en">
      <body>
        <AppProviders>
          <StatusPage
            title="Something went wrong"
            description="The page could not be shown. Try again in a moment."
            actions={<Button onClick={retry}>Try again</Button>}
          />
        </AppProviders>
      </body>
    </html>
  );
}
