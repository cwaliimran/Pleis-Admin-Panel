'use client';

import { CompanySelectionStorage } from '@/app/common/header/company-selection-storage';
import { useCompanySelectionState } from '@/hooks/useCompanySelectionState';
import { Dispatch, SetStateAction, useCallback, useEffect, useMemo, useRef } from 'react';

type ScopeFilters = Record<string, unknown>;
type OrganizationOption = { value: string; label: string };

/** The one organization a filter value names, or null for 'any', none or several. */
const singleOrganization = (value: unknown): string | null => {
  if (Array.isArray(value)) return value.length === 1 ? String(value[0]) : null;
  return typeof value === 'string' && value && value !== 'any' ? value : null;
};

interface ModuleHistoryScopeOptions<F extends ScopeFilters> {
  isOrganizer: boolean;
  filters: F;
  setFilters: Dispatch<SetStateAction<F>>;
  /** The page's empty filter values (decides whether Organization is a pill list or a select). */
  getDefaults: () => F;
}

/**
 * Header scope of the module history pages (Ordering, Reservations, Ticketing, Loyalty).
 *
 *   Super admin  the header company (required) and optionally one of its
 *                organizations. That organization and the filter panel's
 *                Organization field are one state: a change in one shows in the other.
 *   Organizer    optionally some of their organizations (none = all of them).
 */
export function useModuleHistoryScope<F extends ScopeFilters>({
  isOrganizer,
  filters,
  setFilters,
  getDefaults,
}: ModuleHistoryScopeOptions<F>) {
  const { companyId, organizationId, organizerOrganizationIds, isLoading } = useCompanySelectionState();
  const organizerKey = organizerOrganizationIds.join(',');

  const scopeParams = useMemo(() => {
    const params: Record<string, string> = {};
    if (isOrganizer) {
      if (organizerKey) params.organizations = organizerKey;
    } else {
      if (companyId) params.companyOrganizer = companyId;
      if (organizationId) params.organization = organizationId;
    }
    return params;
  }, [isOrganizer, organizerKey, companyId, organizationId]);

  // A super admin keeps every organization of the company pickable in the panel.
  const facetParams = useMemo<Record<string, string>>(
    () => (isOrganizer ? scopeParams : companyId ? { companyOrganizer: companyId } : {}),
    [isOrganizer, scopeParams, companyId]
  );

  // Organization (and the venue under it) as the header names it.
  const withOrganization = useCallback(
    (previous: F, nextOrganizationId: string | null): F => {
      const defaults = getDefaults();
      const organization = nextOrganizationId
        ? Array.isArray(defaults.organization)
          ? [nextOrganizationId]
          : nextOrganizationId
        : defaults.organization;
      return { ...previous, organization, ...('venue' in defaults ? { venue: defaults.venue } : {}) };
    },
    [getDefaults]
  );

  // Header organization → panel (super admin). Several organizations picked in the
  // panel leave the header on "All organizations" and stay as they are.
  useEffect(() => {
    if (isOrganizer || isLoading) return;
    setFilters((previous) => {
      const current = singleOrganization(previous.organization);
      if (current === organizationId) return previous;
      if (!organizationId && current === null) return previous;
      return withOrganization(previous, organizationId);
    });
  }, [isOrganizer, isLoading, organizationId, setFilters, withOrganization]);

  // A new company starts from empty filters (events, items and organizations
  // belong to the company); new organizer organizations clear the Organization filter.
  const previousScope = useRef<string | null>(null);
  const companyScope = isOrganizer ? organizerKey : companyId || '';
  useEffect(() => {
    if (isLoading) return;
    if (previousScope.current !== null && previousScope.current !== companyScope) {
      setFilters((previous) => (isOrganizer ? withOrganization(previous, null) : getDefaults()));
    }
    previousScope.current = companyScope;
  }, [companyScope, isLoading, isOrganizer, setFilters, getDefaults, withOrganization]);

  /** Panel → header (super admin): one organization picked shows in the header. */
  const syncHeaderOrganization = (values: ScopeFilters, organizationOptions: OrganizationOption[] = []) => {
    if (isOrganizer) return;
    const picked = singleOrganization(values.organization);
    if (picked === organizationId) return;
    const option = organizationOptions.find(({ value }) => value === picked);
    CompanySelectionStorage.setSelectedOrganization(
      picked && companyId ? { value: picked, label: option?.label || 'Unknown Organization', companyId } : null
    );
  };

  const panelOrganization = singleOrganization(filters.organization);
  const inSync = isOrganizer || panelOrganization === organizationId || (!organizationId && panelOrganization === null);

  const scopeReady = !isLoading && (isOrganizer || Boolean(companyId));

  return {
    companyId,
    /** The filter options may load: the selection is read and a super admin has a company. */
    scopeReady,
    /** The list may load: the selection is read, a super admin has a company and the panel follows the header. */
    ready: scopeReady && inSync,
    scopeParams,
    facetParams,
    /** Changes whenever the header scope does (back to page 1). */
    scopeKey: `${companyId}|${organizationId}|${organizerKey}`,
    syncHeaderOrganization,
  };
}
