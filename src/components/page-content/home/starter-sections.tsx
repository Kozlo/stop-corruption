import { Grid, Section, Text } from '@nativefirst/ui';
import type { Dictionary } from '@/lib/i18n/dictionary';

/** Three cards that say what the starter holds. */
export const StarterSections = ({ sections }: { sections: Dictionary['home']['sections'] }) => (
  <Grid columns={{ xs: 1, md: 3 }} gap="lg">
    {sections.map(({ key, title, text }) => (
      <Section key={key} title={title} headingLevel={2} headingSize="md" surface="card">
        <Text>{text}</Text>
      </Section>
    ))}
  </Grid>
);
