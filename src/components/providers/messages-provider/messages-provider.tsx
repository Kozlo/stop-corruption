'use client';

import type { ReactNode } from 'react';
import { MessagesContext, type Messages } from '@/lib/messages-context';

export const MessagesProvider = ({
  messages,
  children,
}: {
  messages: Messages;
  children: ReactNode;
}) => <MessagesContext value={messages}>{children}</MessagesContext>;
