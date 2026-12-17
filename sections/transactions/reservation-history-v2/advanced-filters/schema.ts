import { withFacetOptions } from '../../module-history-shared';
import { STATUS_CONFIG } from '../config/config';
import type { ReservationStatus } from '../types/types';
import { FilterFieldDef, FilterOption, FilterSectionDef } from './types';

const ANY_OPTION: FilterOption = { value: 'any', label: 'Any' };

const pills = (...values: string[]): FilterOption[] => values.map((value) => ({ value, label: value }));

// Only the filters GET module-history/reservations applies (reservationHistory.compile).
// Company, organization, reservation type and occasion options come from the API facets.
export const FILTER_SECTIONS: FilterSectionDef[] = [
  {
    id: 'scope',
    label: 'Scope',
    fields: [
      { id: 'company', label: 'Company', type: 'pill', superAdminOnly: true, options: [] },
      { id: 'organization', label: 'Organization', type: 'pill', options: [] },
      { id: 'reservationType', label: 'Reservation type', type: 'select', options: [ANY_OPTION] },
      { id: 'timeOfDay', label: 'Time of day', type: 'range', unit: 'h' },
    ],
  },
  {
    id: 'reservation',
    label: 'Reservation',
    fields: [
      { id: 'action', label: 'Action', type: 'pill', options: pills('create', 'update', 'cancel', 'refund', 'no_show') },
      {
        id: 'status',
        label: 'Status',
        type: 'pill',
        options: (Object.keys(STATUS_CONFIG) as ReservationStatus[]).map((value) => ({ value, label: STATUS_CONFIG[value].label })),
      },
      { id: 'condition', label: 'Condition', type: 'pill', options: pills('free', 'minimum_spend') },
      { id: 'partySize', label: 'Party size', type: 'range' },
      { id: 'occasion', label: 'Occasion', type: 'select', options: [ANY_OPTION] },
      { id: 'hasGuestNote', label: 'Has guest note', type: 'tristate' },
      { id: 'autoConfirmed', label: 'Auto-confirmed', type: 'tristate' },
      { id: 'hasRejectionReason', label: 'Has rejection reason', type: 'tristate' },
    ],
  },
  {
    id: 'staff',
    label: 'Staff',
    fields: [
      {
        id: 'staffActionVia',
        label: 'Staff action via',
        type: 'select',
        options: [
          ANY_OPTION,
          { value: 'web_admin_app', label: 'Web admin app' },
          { value: 'mobile_staff_app', label: 'Mobile staff app' },
          { value: 'auto', label: 'Auto (system)' },
        ],
      },
    ],
  },
  {
    id: 'moneyVoucher',
    label: 'Money & voucher',
    fields: [
      { id: 'prepaidAmount', label: 'Prepaid amount', type: 'range', unit: 'EUR' },
      {
        id: 'voucherStatus',
        label: 'Voucher status',
        type: 'pill',
        options: pills('ISSUED', 'PARTIALLY_USED', 'USED', 'EXPIRED', 'CANCELLED', 'FORFEITED'),
      },
      { id: 'voucherBalance', label: 'Voucher balance', type: 'range', unit: 'EUR' },
      { id: 'settlementStatus', label: 'Settlement status', type: 'pill', options: pills('HELD', 'PENDING', 'SETTLED', 'EXCLUDED', 'NO_TRANSACTION') },
    ],
  },
];

const ALL_FIELDS: FilterFieldDef[] = FILTER_SECTIONS.flatMap((section) => section.fields);

export const getFieldById = (id: string): FilterFieldDef | undefined => ALL_FIELDS.find((field) => field.id === id);

export const getOptionLabel = (fieldId: string, value: string): string | undefined =>
  getFieldById(fieldId)?.options?.find((option) => option.value === value)?.label;

/** Live option lists from the API (scope, types, events …), keyed by field id. */
export type FilterFacets = Record<string, FilterOption[] | undefined>;

export const getScopedSections = (companyId?: string, facets?: FilterFacets): FilterSectionDef[] => {
  if (!companyId) return withFacetOptions(FILTER_SECTIONS, facets);

  const scoped = FILTER_SECTIONS.map((section) => ({
    ...section,
    fields: section.fields
      .filter((field) => !field.superAdminOnly)
      .map((field) => ({ ...field, options: field.options?.filter((option) => !option.companyId || option.companyId === companyId) })),
  }));
  return withFacetOptions(scoped, facets);
};
