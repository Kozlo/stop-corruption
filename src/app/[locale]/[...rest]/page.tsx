import { notFound } from 'next/navigation';

// Next shows its own 404 for a path no route matches, outside the locale layout.
// Matching every unknown path under a locale and calling `notFound()` here
// renders `[locale]/not-found.tsx` inside the layout instead: in the visitor's language, with the header.
export default function UnknownPath() {
  return notFound();
}
