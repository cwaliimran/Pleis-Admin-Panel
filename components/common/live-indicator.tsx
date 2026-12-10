'use client';

import { cn } from '@/lib/utils';
import React from 'react';

/** Connection state of a live (Socket.IO) feed, as order and reservation sockets report it. */
export type LiveSocketStatus = 'idle' | 'connecting' | 'connected' | 'disconnected' | 'error';

/**
 * `idle` is deliberately absent — before an organization is picked there is
 * nothing to be connected to, so the indicator does not render at all.
 * `subject` names what the feed brings in ("new orders", "reservation changes"),
 * `feed` the feed itself ("order feed").
 */
const config = (subject: string, feed: string): Partial<Record<LiveSocketStatus, { label: string; title: string; dotClass: string; textClass: string }>> => ({
  connected: {
    label: 'Live',
    title: `Connected — ${subject} appear automatically`,
    dotClass: 'bg-green-500',
    textClass: 'text-green-600 dark:text-green-400',
  },
  connecting: {
    label: 'Connecting',
    title: `Connecting to the live ${feed}`,
    dotClass: 'bg-amber-500 animate-pulse',
    textClass: 'text-amber-600 dark:text-amber-400',
  },
  disconnected: {
    label: 'Offline',
    title: `Not connected — ${subject} will not appear until you refresh`,
    dotClass: 'bg-gray-400',
    textClass: 'text-gray-500 dark:text-gray-400',
  },
  error: {
    label: 'Offline',
    title: `Live feed unavailable — ${subject} will not appear until you refresh`,
    dotClass: 'bg-red-500',
    textClass: 'text-red-600 dark:text-red-400',
  },
});

export const LiveIndicator: React.FC<{ status: LiveSocketStatus; subject: string; feed: string }> = ({ status, subject, feed }) => {
  const entry = config(subject, feed)[status];
  if (!entry) return null;

  return (
    <span
      title={entry.title}
      aria-live="polite"
      className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-2 py-0.5 text-[11px] font-bold tracking-wide uppercase dark:border-gray-700"
    >
      <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', entry.dotClass)} />
      <span className={entry.textClass}>{entry.label}</span>
    </span>
  );
};
