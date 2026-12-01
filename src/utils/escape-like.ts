/**
 * `text` with LIKE's wildcards (`%`, `_`) and its escape character (`\`)
 * escaped, so that in a LIKE or ILIKE pattern it matches only itself.
 */
export const escapeLike = ({ text }: { text: string }): string => text.replace(/[\\%_]/g, '\\$&');
