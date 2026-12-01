import { useContext } from 'react';
import { MessagesContext, type Messages } from '@/lib/messages-context';

/** The sentences for a page that has no props, and the language they are in. */
export const useMessages = (): Messages => {
  const messages = useContext(MessagesContext);
  if (!messages) throw new Error('useMessages needs a MessagesProvider above it.');
  return messages;
};
