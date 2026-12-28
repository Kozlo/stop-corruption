import NextForm from 'next/form';
import { Button, TextField } from '@nativefirst/ui';
import type { Dictionary } from '@/lib/i18n/dictionary';

/**
 * One field that finds a company or a buyer: a GET form to the list (`name=`), where the text is
 * looked for in both names. It needs no script; with one the list opens without a page load.
 */
export const HomeSearch = ({
  action,
  text,
}: {
  /** The list's address in the page's language. */
  action: string;
  text: Dictionary['home']['hero']['search'];
}) => (
  <NextForm action={action} role="search" className="sc-search">
    <TextField label={text.label} name="name" type="search" size="lg" />
    <Button type="submit" size="lg">
      {text.submit}
    </Button>
  </NextForm>
);
