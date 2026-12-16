'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { useMemo } from 'react';

import { menuGroups } from '@/app/(organizer)/organizer/@left/data';
import { paths } from '@/app/(organizer)/organizer/@left/paths';
import { GATED_EXTRA_URLS, GATED_MENU_GROUPS, MODULE_LABELS, useOrganizerModules } from '@/hooks/useOrganizerModules';
import { Module } from '@/store/Reducer/company-subscription-api';

type Item = { url?: string; items?: Item[] };
const urlsOf = (items: Item[] = []): string[] => items.flatMap((i) => [...(i.url ? [i.url] : []), ...urlsOf(i.items)]);

/** URL → module, for the pages of the Ordering, Reservations, Ticketing and Loyalty menu groups (and events). */
const gatedUrls = (() => {
  const open = new Set(menuGroups.filter((g) => !GATED_MENU_GROUPS[g.key]).flatMap((g) => [g.key, ...urlsOf(g.items)]));
  const out: [string, Module][] = [];
  menuGroups.forEach((g) => {
    const gatedModule = GATED_MENU_GROUPS[g.key];
    if (!gatedModule) return;
    new Set([g.key, ...urlsOf(g.items)]).forEach((url) => !open.has(url) && out.push([url, gatedModule]));
  });
  Object.entries(GATED_EXTRA_URLS).forEach(([url, gatedModule]) => out.push([url, gatedModule]));
  return out.sort((a, b) => b[0].length - a[0].length);
})();

const moduleOfPath = (pathname: string) => gatedUrls.find(([url]) => pathname === url || pathname.startsWith(`${url}/`))?.[1] || null;

const NOTICE: Partial<Record<Module, string>> = {
  ordering: 'Existing orders stay available. Guests cannot place new orders.',
  reservations: 'Existing reservations stay available. New reservations cannot be made.',
  ticketing: 'Existing events and tickets stay available. New events cannot be published and guests cannot buy tickets.',
  loyalty: 'Existing members and loyalty data stay available. Nothing new can be created and no club points are earned.',
};

/**
 * #18 "lock modules not in plan": an Ordering / Reservations / Ticketing / Loyalty page whose module is not
 * in force stays visible with its data; this notice sits above it and create actions are disabled.
 * A module the Company never had (no data, never paid; Q&A-4 #2) is locked whole instead.
 */
export default function ModuleGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '';
  const { has, isLocked, planModules } = useOrganizerModules();
  const lockedModule = useMemo(() => moduleOfPath(pathname), [pathname]);

  if (!lockedModule || has(lockedModule)) return <>{children}</>;

  // Ticketing chosen in the plan but not on yet: only the billing setup fee is missing.
  const title =
    lockedModule === 'ticketing' && planModules.includes('ticketing')
      ? 'Ticketing turns on once the billing setup fee is paid.'
      : `${MODULE_LABELS[lockedModule]} is not in your plan.`;

  // Never part of this Company's plan and no data of its own: the module is locked whole.
  if (isLocked(lockedModule)) {
    return (
      <div className="mx-4 mt-4 flex flex-col items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 px-5 py-6 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100">
        <span className="text-base font-semibold">{title}</span>
        <Link href={paths.organizer.subscription} className="font-semibold underline">
          Go to Subscription
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="mx-4 mt-4 flex flex-col gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 md:flex-row md:items-center md:justify-between dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100">
        <div>
          <span className="font-semibold">{title}</span> {NOTICE[lockedModule]}
        </div>
        <Link href={paths.organizer.subscription} className="shrink-0 font-semibold underline">
          Go to Subscription
        </Link>
      </div>
      {children}
    </>
  );
}
