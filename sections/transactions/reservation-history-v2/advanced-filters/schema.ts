import { FilterFieldDef, FilterOption, FilterSectionDef } from './types';

const ANY_OPTION: FilterOption = { value: 'any', label: 'Any' };

const pills = (...values: string[]): FilterOption[] => values.map((value) => ({ value, label: value }));

const VENUE_OPTIONS: FilterOption[] = [
  { value: 'pleis-cabaret-tkalciceva', label: 'PLEIS Cabaret — Tkalčićeva', companyId: 'cabaret-grupa' },
  { value: 'nokturno-jarun', label: 'Nokturno — Jarun', companyId: 'nokturno-ugostiteljstvo' },
  { value: 'alcatraz-centar', label: 'Alcatraz — Centar', companyId: 'alcatraz-events' },
];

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
        options: [
          { value: 'cabaret-grupa', label: 'Cabaret Grupa d.o.o.' },
          { value: 'nokturno-ugostiteljstvo', label: 'Nokturno Ugostiteljstvo d.o.o.' },
          { value: 'alcatraz-events', label: 'Alcatraz Events j.d.o.o.' },
        ],
      },
      {
        id: 'organization',
        label: 'Organization',
        type: 'pill',
        primary: true,
        options: [
          { value: 'pleis-cabaret', label: 'PLEIS Cabaret', companyId: 'cabaret-grupa' },
          { value: 'nokturno', label: 'Nokturno', companyId: 'nokturno-ugostiteljstvo' },
          { value: 'alcatraz-zagreb', label: 'Alcatraz Zagreb', companyId: 'alcatraz-events' },
        ],
      },
      { id: 'venue', label: 'Venue', type: 'pill', primary: true, options: VENUE_OPTIONS },
      {
        id: 'linkedEvent',
        label: 'Linked event',
        type: 'select',
        options: [
          ANY_OPTION,
          { value: 'nokturno-opening', label: 'Nokturno Opening' },
          { value: 'ljetna-terasa-live', label: 'Ljetna Terasa Live' },
          { value: 'cabaret-noir', label: 'Cabaret Noir' },
          { value: 'cabaret-season-2026', label: 'Cabaret Season 2026' },
        ],
      },
      {
        id: 'reservationType',
        label: 'Reservation type',
        type: 'select',
        options: [
          ANY_OPTION,
          { value: 'standard_table', label: 'Standard table' },
          { value: 'vip_booth', label: 'VIP booth' },
          { value: 'group_table', label: 'Group table' },
        ],
      },
      {
        id: 'timeslot',
        label: 'Timeslot',
        type: 'select',
        options: [
          ANY_OPTION,
          { value: 'first_seating', label: 'First seating' },
          { value: 'second_seating', label: 'Second seating' },
          { value: 'late_seating', label: 'Late seating' },
        ],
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
        options: [
          ANY_OPTION,
          { value: 'birthday', label: 'Birthday' },
          { value: 'anniversary', label: 'Anniversary' },
          { value: 'business', label: 'Business' },
          { value: 'other', label: 'Other' },
        ],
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
      { id: 'settlementStatus', label: 'Settlement status', type: 'pill', primary: true, options: pills('HELD', 'PENDING', 'SETTLED', 'EXCLUDED') },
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

export const getScopedSections = (companyId?: string): FilterSectionDef[] => {
  if (!companyId) return FILTER_SECTIONS;

  return FILTER_SECTIONS.map((section) => ({
    ...section,
    fields: section.fields
      .filter((field) => !field.superAdminOnly)
      .map((field) => ({ ...field, options: field.options?.filter((option) => !option.companyId || option.companyId === companyId) })),
  }));
};
