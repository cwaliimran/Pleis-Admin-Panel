import { FilterFieldDef, FilterOption, FilterSectionDef } from './types';

const ANY_OPTION: FilterOption = { value: 'any', label: 'Any' };

const pills = (...values: string[]): FilterOption[] => values.map((value) => ({ value, label: value }));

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
      {
        id: 'venue',
        label: 'Venue',
        type: 'pill',
        primary: true,
        options: [
          { value: 'pleis-cabaret-tkalciceva', label: 'PLEIS Cabaret — Tkalčićeva', companyId: 'cabaret-grupa' },
          { value: 'nokturno-jarun', label: 'Nokturno — Jarun', companyId: 'nokturno-ugostiteljstvo' },
          { value: 'alcatraz-centar', label: 'Alcatraz — Centar', companyId: 'alcatraz-events' },
        ],
      },
      {
        id: 'deliveryLocation',
        label: 'Delivery location',
        type: 'select',
        options: [ANY_OPTION, { value: 'stol-1', label: 'Stol 1' }, { value: 'stol-2', label: 'Stol 2' }, { value: 'sank', label: 'Šank' }],
      },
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
        primary: true,
        options: pills('sent', 'preparing', 'delivered', 'awaiting_payment', 'paid', 'rejected', 'cancelled'),
      },
      { id: 'paymentType', label: 'Payment type', type: 'pill', primary: true, options: pills('pay_now', 'pay_later') },
      { id: 'deliveryMethod', label: 'Delivery method', type: 'pill', primary: true, options: pills('counter_pickup', 'table_delivery', 'to_go') },
      {
        id: 'round',
        label: 'Round',
        type: 'select',
        options: [ANY_OPTION, { value: 'first', label: 'First order' }, { value: 'later', label: 'Later round' }],
      },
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
      { id: 'customerNotified', label: 'Customer notified', type: 'tristate' },
    ],
  },
  {
    id: 'money',
    label: 'Money',
    fields: [
      {
        id: 'orderTotal',
        label: 'Order total',
        type: 'range',
        unit: 'EUR',
        primary: true,
      },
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
      { id: 'venueSubcategory', label: 'Venue subcategory', type: 'select', options: [ANY_OPTION] },
      { id: 'presetCategory', label: 'Preset category', type: 'pill', options: pills('HRANA', 'PIĆA', 'OSTALO') },
      { id: 'presetSubcategory', label: 'Preset subcategory', type: 'select', options: [ANY_OPTION] },
      { id: 'presetType', label: 'Preset type', type: 'select', options: [ANY_OPTION] },
      { id: 'brand', label: 'Brand', type: 'select', options: [ANY_OPTION] },
      { id: 'brandPrincipal', label: 'Brand principal', type: 'select', options: [ANY_OPTION] },
      { id: 'cuisine', label: 'Cuisine', type: 'pill', options: pills('italian', 'dalmatian', 'fusion') },
      { id: 'serving', label: 'Serving', type: 'select', options: [ANY_OPTION] },
      { id: 'dietTags', label: 'Diet tags', type: 'pill', options: pills('vegetarian', 'vegan', 'gluten_free') },
      { id: 'allergens', label: 'Allergens · EU 1169/2011', type: 'pill', options: pills('gluten', 'milk', 'eggs', 'nuts', 'soy', 'celery') },
      { id: 'daypart', label: 'Daypart', type: 'pill', options: pills('morning', 'afternoon', 'evening', 'late_night') },
      { id: 'combo', label: 'Combo', type: 'select', options: [ANY_OPTION] },
      {
        id: 'itemStatus',
        label: 'Item status',
        type: 'pill',
        options: pills('sent', 'preparing', 'delivered', 'awaiting_payment', 'paid', 'rejected', 'cancelled'),
      },
      { id: 'tipLine', label: 'Tip line', type: 'select', options: [ANY_OPTION] },
      { id: 'toGoAllowed', label: 'To-go allowed', type: 'tristate' },
      { id: 'confirmationRequired', label: 'Confirmation required', type: 'tristate' },
      { id: 'posItemId', label: 'POS item ID', type: 'text', placeholder: 'Organizer-side reconciliation' },
    ],
  },
  {
    id: 'discounts',
    label: 'Discounts',
    fields: [
      {
        id: 'discountSource',
        label: 'Discount source',
        type: 'pill',
        options: pills('menu_discount', 'loyalty_item_on_discount', 'promo_code_checkout', 'combo_allocation', 'manual_staff'),
      },
      { id: 'discountType', label: 'Discount type', type: 'pill', options: pills('percentage', 'fixed_amount') },
      { id: 'specificDiscount', label: 'Specific discount or promotion', type: 'select', options: [ANY_OPTION] },
      { id: 'amountOff', label: 'Amount off', type: 'range', unit: 'EUR' },
    ],
  },
  {
    id: 'settlementDocuments',
    label: 'Settlement & documents',
    fields: [
      {
        id: 'settlementTrack',
        label: 'Settlement track',
        type: 'pill',
        primary: true,
        options: pills('payout', 'offapp'),
      },
      { id: 'settlementStatus', label: 'Settlement status', type: 'pill', primary: true, options: pills('HELD', 'PENDING', 'SETTLED', 'EXCLUDED') },
      {
        id: 'batch',
        label: 'Batch',
        type: 'select',
        options: [ANY_OPTION, { value: 'PB-2026-06-30', label: 'PB-2026-06-30' }, { value: 'not-in-a-batch', label: 'Not in a batch' }],
      },
      {
        id: 'fiscalizationStatus',
        label: 'Fiscalization status',
        type: 'pill',
        options: pills('NOT_FISCALIZED', 'FISCALIZED', 'FISCALIZATION_FAILED'),
      },
      {
        id: 'confirmationStatus',
        label: 'Confirmation status',
        type: 'select',
        options: [ANY_OPTION, { value: 'not_sent', label: 'Not sent' }, { value: 'sent', label: 'Sent' }, { value: 'delivered', label: 'Delivered' }],
      },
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
