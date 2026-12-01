/** `?a=1&b=two`, without the empty values; an empty string when nothing is left. */
export const buildQueryString = ({
  params,
}: {
  params: Record<string, string | undefined>;
}): string => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  const text = search.toString();
  return text ? `?${text}` : '';
};
