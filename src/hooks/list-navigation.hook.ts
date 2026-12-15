'use client';

import { useEffect, type TransitionStartFunction } from 'react';
import { listNavigation } from '@/utils/list-navigation';

/** A plain click: no key held, the main button, a link that opens in this tab. */
const isPlainClick = (event: MouseEvent): boolean =>
  !event.defaultPrevented &&
  event.button === 0 &&
  !event.metaKey &&
  !event.ctrlKey &&
  !event.shiftKey &&
  !event.altKey;

const followedLink = (event: MouseEvent): HTMLAnchorElement | null => {
  if (!isPlainClick(event) || !(event.target instanceof Element)) return null;
  const anchor = event.target.closest('a');
  if (anchor === null || anchor.hasAttribute('download')) return null;
  if (anchor.target !== '' && anchor.target !== '_self') return null;
  return anchor.closest('main') === null ? null : anchor;
};

/**
 * Takes over the links inside the page that lead to another view of the same list (a column's
 * sort, a page number, a company's or a buyer's name, "Clear") and loads them in the given
 * transition, as the form's submit does: the page the visitor is on stays, and its `pending`
 * marks the results as loading, until the new rows are in. It keeps the scroll position, except
 * when the list becomes another company's or buyer's. Without script the links are plain links.
 */
export const useListNavigation = ({
  basePath,
  push,
  startTransition,
}: {
  basePath: string;
  push: (href: string, options: { scroll: boolean }) => void;
  startTransition: TransitionStartFunction;
}) => {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const anchor = followedLink(event);
      if (anchor === null) return;
      const next = listNavigation({ href: anchor.href, current: window.location.href, basePath });
      if (next === null) return;
      // Before the link's own handler (the router's): this one runs at the document, capturing.
      event.preventDefault();
      event.stopPropagation();
      startTransition(() => push(next.href, { scroll: next.scroll }));
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [basePath, push, startTransition]);
};
