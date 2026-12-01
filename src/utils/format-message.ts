/** Fills `{name}` placeholders in a translated sentence. An unknown placeholder stays as written. */
export const formatMessage = ({
  template,
  values,
}: {
  template: string;
  values: Record<string, string | number>;
}): string =>
  template.replace(/\{(\w+)\}/g, (placeholder, key: string) => String(values[key] ?? placeholder));
