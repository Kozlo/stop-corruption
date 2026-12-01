import { Section } from '@nativefirst/ui';
import { GreetingForm } from '@/components/greeting-form';
import type { Dictionary } from '@/lib/i18n/dictionary';

export const GreetingSection = ({ text }: { text: Dictionary['home']['form'] }) => (
  <Section
    title={text.title}
    headingLevel={2}
    headingSize="md"
    description={text.description}
    surface="card"
  >
    <GreetingForm text={text} />
  </Section>
);
