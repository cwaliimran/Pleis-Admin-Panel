'use client';

import { useCallback } from 'react';
import { useSelector } from 'react-redux';

import { paths } from '@/app/(organizer)/organizer/@left/paths';
import { Module, useGetCompanySubscriptionQuery } from '@/store/Reducer/company-subscription-api';
import { RootState } from '@/store/store';

/**
 * Module gating in the Partner Dashboard (Requirement Set #18 / #88). Ordering, Reservations,
 * Ticketing and Loyalty count only when they are in force for the Company: without them every
 * page stays visible with its existing data, but nothing new can be created. Ticketing is on
 * once the billing setup fee is paid, and selling tickets also needs the Billko API key
 * (16.12.2026). The backend enforces the same rule.
 */
export const GATED_MENU_GROUPS: Record<string, Module> = {
  [paths.organizer.orderManagement]: 'ordering',
  [paths.organizer.reservation]: 'reservations',
  [paths.organizer.ticketing]: 'ticketing',
  [paths.organizer.loyalty.default]: 'loyalty',
};

/** Pages outside those menu groups that belong to a module (events are sold through Ticketing). */
export const GATED_EXTRA_URLS: Record<string, Module> = {
  [paths.organizer.events.default]: 'ticketing',
};

export const MODULE_LABELS: Record<Module, string> = {
  ordering: 'Ordering',
  reservations: 'Reservations',
  ticketing: 'Ticketing',
  loyalty: 'Loyalty',
};

export function useOrganizerModules() {
  const { user } = useSelector((state: RootState) => state.userSlice);
  const userType = user?.accountState?.userType || user?.role;
  const skip = !user?.token || userType === 'admin';
  const { data, isLoading, isError } = useGetCompanySubscriptionQuery({ isAdmin: false }, { skip });
  const modules = data?.activeModules;
  // Unknown (admin / loading / error / older backend) → do not block anything; the backend still does.
  const known = Array.isArray(modules);
  const key = known ? modules!.join(',') : '';
  const has = useCallback((m: Module) => !known || key.split(',').includes(m), [known, key]);
  // Off and never used by this Company (Q&A-4 #2): the whole module is locked, not only new actions.
  const lockedKey = known && Array.isArray(data?.lockedModules) ? data!.lockedModules!.join(',') : '';
  const isLocked = useCallback((m: Module) => Boolean(lockedKey) && lockedKey.split(',').includes(m), [lockedKey]);
  const planModules = data?.plan?.modules || [];
  const ticketingSetup = data?.ticketingSetup ?? null;
  return { modules: modules || null, known, isLoading, isError, has, isLocked, planModules, ticketingSetup };
}

/**
 * True when no event can be created or published: Ticketing not in force (not in the plan, or
 * the billing setup fee unpaid) or the Billko API key missing.
 */
export function useTicketingLocked() {
  const { has, ticketingSetup, isLoading } = useOrganizerModules();
  // Locked until the subscription has loaded, so nothing can be opened before the answer
  // (admins skip the query: isLoading stays false for them).
  if (isLoading) return true;
  return !has('ticketing') || ticketingSetup?.billkoKey === false;
}

/** True when `module` is not in the Company's plan: create actions for it are disabled. */
export function useModuleLocked(module: Module) {
  return !useOrganizerModules().has(module);
}
