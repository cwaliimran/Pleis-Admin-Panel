import { withFacetOptions } from '../../module-history-shared';
import { FilterFieldDef, FilterOption, FilterSectionDef } from './types';

const ANY_OPTION: FilterOption = { value: 'any', label: 'Any' };

const pills = (...values: string[]): FilterOption[] => values.map((value) => ({ value, label: value }));

const VENUE_OPTIONS: FilterOption[] = [];

export const FILTER_SECTIONS: FilterSectionDef[] = [
  {
    id: 'scope',
    label: 'Scope',
    fields: [
      {
        id: 'company',
        label: 'Company',
        type: 'pill',
        superAdminOnly: true,
        options: [],
      },
      {
        id: 'organization',
        label: 'Organization',
        type: 'pill',
        primary: true,
        options: [],
      },
      { id: 'venue', label: 'Venue', type: 'pill', primary: true, options: VENUE_OPTIONS },
      {
        id: 'linkedEvent',
        label: 'Linked event',
        type: 'select',
        options: [ANY_OPTION],
      },
      {
        id: 'reservationType',
        label: 'Reservation type',
        type: 'select',
        options: [ANY_OPTION],
      },
      {
        id: 'timeslot',
        label: 'Timeslot',
        type: 'select',
        options: [ANY_OPTION],
      },
      { id: 'timeOfDay', label: 'Time of day', type: 'range', unit: 'h' },
    ],
  },
  {
    id: 'reservation',
    label: 'Reservation',
    fields: [
      { id: 'action', label: 'Action', type: 'pill', primary: true, options: pills('create', 'update', 'cancel', 'refund', 'no_show') },
      {
        id: 'status',
        label: 'Status',
        type: 'pill',
        primary: true,
        options: pills('new', 'awaiting_payment', 'confirmed', 'show', 'no_show', 'cancelled', 'expired'),
      },
      { id: 'condition', label: 'Condition', type: 'pill', primary: true, options: pills('free', 'minimum_spend') },
      { id: 'partySize', label: 'Party size', type: 'range' },
      { id: 'table', label: 'Table', type: 'text', placeholder: 'Type to match...' },
      {
        id: 'occasion',
        label: 'Occasion',
        type: 'select',
        options: [ANY_OPTION],
      },
      { id: 'hasGuestNote', label: 'Has guest note', type: 'tristate' },
      { id: 'autoConfirmed', label: 'Auto-confirmed', type: 'tristate' },
      { id: 'hasRejectionReason', label: 'Has rejection reason', type: 'tristate' },
      { id: 'contactPhone', label: 'Contact phone', type: 'text', placeholder: 'Partial match' },
    ],
  },
  {
    id: 'staff',
    label: 'Staff',
    fields: [
      { id: 'confirmedBy', label: 'Confirmed by', type: 'text', placeholder: 'User picker, or Auto-confirmed' },
      { id: 'checkedInBy', label: 'Checked in by', type: 'text', placeholder: 'Type to match...' },
      { id: 'closedBy', label: 'Closed by', type: 'text', placeholder: 'Type to match...' },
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
      { id: 'prepaidAmount', label: 'Prepaid amount', type: 'range', unit: 'EUR', primary: true },
      {
        id: 'voucherStatus',
        label: 'Voucher status',
        type: 'pill',
        primary: true,
        options: pills('ISSUED', 'PARTIALLY_USED', 'USED', 'EXPIRED', 'CANCELLED', 'FORFEITED'),
      },
      { id: 'voucherBalance', label: 'Voucher balance', type: 'range', unit: 'EUR' },
      { id: 'initialValue', label: 'Initial value', type: 'range', unit: 'EUR' },
      {
        id: 'validity',
        label: 'Validity',
        type: 'select',
        options: [ANY_OPTION, { value: 'within_window', label: 'Within window' }, { value: 'outside_window', label: 'Outside window' }],
      },
      { id: 'resolutionReason', label: 'Resolution reason', type: 'tristate' },
      { id: 'unspentBalance', label: 'Unspent balance', type: 'range', unit: 'EUR' },
      { id: 'voucherCode', label: 'Voucher code', type: 'text', placeholder: 'Type to match...' },
      { id: 'redeemableAt', label: 'Redeemable at', type: 'select', options: [ANY_OPTION, ...VENUE_OPTIONS] },
      { id: 'settlementStatus', label: 'Settlement status', type: 'pill', primary: true, options: pills('HELD', 'PENDING', 'SETTLED', 'EXCLUDED', 'NO_TRANSACTION') },
      {
        id: 'exclusionReason',
        label: 'Exclusion reason',
        type: 'pill',
        options: pills('VOUCHER_FUNDED', 'REFUNDED', 'CHARGEBACK', 'Manual'),
      },
    ],
  },
  {
    id: 'accessCodes',
    label: 'Access codes',
    fields: [
      { id: 'accessType', label: 'Access type', type: 'pill', options: pills('owner', 'guest') },
      { id: 'codeStatus', label: 'Code status', type: 'pill', options: pills('active', 'used', 'revoked') },
      { id: 'checkedIn', label: 'Checked in', type: 'tristate' },
      { id: 'sharedCodes', label: 'Shared codes', type: 'range' },
      { id: 'grantedBy', label: 'Granted by', type: 'text', placeholder: 'Type to match...' },
      { id: 'scannedBy', label: 'Scanned by', type: 'text', placeholder: 'Type to match...' },
      {
        id: 'scannedVia',
        label: 'Scanned via',
        type: 'select',
        options: [
          ANY_OPTION,
          { value: 'web_admin_app', label: 'Web admin app' },
          { value: 'mobile_staff_app', label: 'Mobile staff app' },
          { value: 'gate_scanner', label: 'Gate scanner' },
        ],
      },
      { id: 'accessCode', label: 'Access code', type: 'text', placeholder: 'Type to match...' },
    ],
  },
  {
    id: 'documents',
    label: 'Documents',
    fields: [
      {
        id: 'confirmationStatus',
        label: 'Confirmation status',
        type: 'select',
        options: [ANY_OPTION, { value: 'generated', label: 'Generated' }, { value: 'not_generated', label: 'Not generated' }],
      },
      { id: 'carriesVoucherBlock', label: 'Carries voucher block', type: 'tristate' },
      { id: 'confirmationDelivery', label: 'Confirmation delivery', type: 'pill', options: pills('pending', 'sent', 'delivered', 'bounced') },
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
