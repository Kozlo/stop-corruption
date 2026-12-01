import 'server-only';

/** Where a real app would save something. The starter has no database: it returns what it was given. */
export const receiveName = async ({ name }: { name: string }): Promise<{ name: string }> => ({
  name,
});
