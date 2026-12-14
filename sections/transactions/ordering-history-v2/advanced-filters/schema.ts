import { withFacetOptions } from '../../module-history-shared';
import { FilterFieldDef, FilterOption, FilterSectionDef } from './types';

const ANY_OPTION: FilterOption = { value: 'any', label: 'Any' };

const pills = (...values: string[]): FilterOption[] => values.map((value) => ({ value, label: value }));

// Only the filters GET module-history/ordering applies (orderingHistory.compile).
// Company, organization, delivery location, menu item, menu list and combo options come from the API facets.
export const FILTER_SECTIONS: FilterSectionDef[] = [
  {
    id: 'scope',
    label: 'Scope',
    fields: [
      { id: 'company', label: 'Company', type: 'pill', superAdminOnly: true, options: [] },
      { id: 'organization', label: 'Organization', type: 'pill', options: [] },
      { id: 'deliveryLocation', label: 'Delivery location', type: 'select', options: [ANY_OPTION] },
    ],
  },
  {
    id: 'order',
    label: 'Order',
    fields: [
      {
        id: 'status',
        label: 'Status',
        type: 'pill',
        options: pills('sent', 'preparing', 'delivered', 'awaiting_payment', 'paid', 'rejected', 'cancelled'),
      },
      { id: 'paymentType', label: 'Payment type', type: 'pill', options: pills('pay_now', 'pay_later') },
      { id: 'deliveryMethod', label: 'Delivery method', type: 'pill', options: pills('counter_pickup', 'table_delivery', 'to_go') },
      { id: 'round', label: 'Round', type: 'select', options: [ANY_OPTION, { value: 'later', label: 'Later round' }] },
      { id: 'linkedReservation', label: 'Linked reservation', type: 'tristate' },
      { id: 'itemCount', label: 'Item count', type: 'range' },
      { id: 'hasGuestNote', label: 'Has guest note', type: 'tristate' },
      { id: 'loyaltyPointsAwarded', label: 'Loyalty points awarded', type: 'tristate' },
    ],
  },
  {
    id: 'staff',
    label: 'Staff',
    fields: [
      { id: 'handledBy', label: 'Changed by', type: 'text', placeholder: 'Type to match...' },
      {
        id: 'handledVia',
        label: 'Changed via',
        type: 'select',
        options: [
          ANY_OPTION,
          { value: 'guest_app', label: 'Guest app' },
          { value: 'mobile_staff_app', label: 'Staff app' },
          { value: 'web_admin_app', label: 'Admin panel' },
        ],
      },
      { id: 'cancelledBy', label: 'Cancelled by', type: 'text', placeholder: 'Type to match...' },
      {
        id: 'cancelReason',
        label: 'Cancel or reject reason',
        type: 'pill',
        options: pills('item_out_of_stock', 'venue_busy_or_closing', 'customer_request', 'customer_not_found_at_table', 'other'),
      },
      { id: 'hasReasonNote', label: 'Has reason note', type: 'tristate' },
    ],
  },
  {
    id: 'money',
    label: 'Money',
    fields: [
      { id: 'orderTotal', label: 'Order total', type: 'range', unit: 'EUR' },
      { id: 'subtotal', label: 'Subtotal', type: 'range', unit: 'EUR' },
      { id: 'voucherApplied', label: 'Voucher applied', type: 'range', unit: 'EUR' },
      { id: 'voucherReleased', label: 'Voucher released', type: 'range', unit: 'EUR' },
      { id: 'tip', label: 'Tip', type: 'range', unit: 'EUR' },
      { id: 'taxTotal', label: 'Tax total', type: 'range', unit: 'EUR' },
    ],
  },
  {
    id: 'items',
    label: 'Items · EXISTS on order lines',
    fields: [
      { id: 'menuItem', label: 'Menu item', type: 'select', options: [ANY_OPTION] },
      { id: 'menuList', label: 'Menu list', type: 'select', options: [ANY_OPTION] },
      { id: 'combo', label: 'Combo', type: 'select', options: [ANY_OPTION] },
      {
        id: 'itemStatus',
        label: 'Item status',
        type: 'pill',
        options: pills('sent', 'preparing', 'delivered', 'awaiting_payment', 'paid', 'rejected', 'cancelled'),
      },
      { id: 'toGoAllowed', label: 'To-go allowed', type: 'tristate' },
      { id: 'confirmationRequired', label: 'Confirmation required', type: 'tristate' },
    ],
  },
  {
    id: 'settlementDocuments',
    label: 'Settlement & documents',
    fields: [
      { id: 'settlementTrack', label: 'Settlement track', type: 'pill', options: pills('payout', 'offapp') },
      { id: 'settlementStatus', label: 'Settlement status', type: 'pill', options: pills('HELD', 'PENDING', 'SETTLED', 'EXCLUDED') },
      { id: 'batch', label: 'Batch', type: 'select', options: [ANY_OPTION, { value: 'not-in-a-batch', label: 'Not in a batch' }] },
      {
        id: 'fiscalizationStatus',
        label: 'Fiscalization status',
        type: 'pill',
        options: pills('NOT_FISCALIZED', 'FISCALIZED', 'FISCALIZATION_FAILED'),
      },
    ],
  },
];

const ALL_FIELDS: FilterFieldDef[] = FILTER_SECTIONS.flatMap((section) => section.fields);

export const getFieldById = (id: string): FilterFieldDef | undefined => ALL_FIELDS.find((field) => field.id === id);

export const getOptionLabel = (fieldId: string, value: string): string | undefined =>
  getFieldById(fieldId)?.options?.find((option) => option.value === value)?.label;

/** Live option lists from the API (scope, delivery locations, menu items …), keyed by field id. */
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
