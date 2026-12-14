'use client';

import { useCallback } from 'react';
import { useSelector } from 'react-redux';

import { paths } from '@/app/(organizer)/organizer/@left/paths';
import { Module, useGetCompanySubscriptionQuery } from '@/store/Reducer/company-subscription-api';
import { RootState } from '@/store/store';

/**
 * Module gating in the Partner Dashboard (Requirement Set #18 / #88). Ticketing is always on.
 * Ordering, Reservations and Loyalty count only when they are in force for the Company: without
 * them every page stays visible with its existing data, but nothing new can be created.
 * The backend enforces the same rule.
 */
export const GATED_MENU_GROUPS: Record<string, Module> = {
  [paths.organizer.orderManagement]: 'ordering',
  [paths.organizer.reservation]: 'reservations',
  [paths.organizer.loyalty.default]: 'loyalty',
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
  const has = useCallback((m: Module) => !known || m === 'ticketing' || key.split(',').includes(m), [known, key]);
  // Off and never used by this Company (Q&A-4 #2): the whole module is locked, not only new actions.
  const lockedKey = known && Array.isArray(data?.lockedModules) ? data!.lockedModules!.join(',') : '';
  const isLocked = useCallback((m: Module) => Boolean(lockedKey) && lockedKey.split(',').includes(m), [lockedKey]);
  return { modules: modules || null, known, isLoading, isError, has, isLocked };
}

/** True when `module` is not in the Company's plan: create actions for it are disabled. */
export function useModuleLocked(module: Module) {
  return !useOrganizerModules().has(module);
}
