import { getOrderStatus } from '../config/config';
import { Order } from '../types/types';
import { getOptionLabel } from './schema';
import { FilterValues, RangeValue, TriState } from './types';

const asStringArray = (value: FilterValues[string]): string[] => (Array.isArray(value) ? value : []);
const asString = (value: FilterValues[string]): string => (typeof value === 'string' ? value : '');
const asRange = (value: FilterValues[string]): RangeValue =>
  value && typeof value === 'object' && !Array.isArray(value) ? value : { min: '', max: '' };

const matchesPills = (selected: string[], actual: string | null | undefined): boolean => !selected.length || (!!actual && selected.includes(actual));

const matchesPillLabels = (fieldId: string, selected: string[], actual: string): boolean =>
  !selected.length || selected.some((value) => getOptionLabel(fieldId, value) === actual);

const matchesSelect = (selected: string, actual: string | undefined): boolean => !selected || selected === 'any' || selected === actual;

const matchesSelectLabel = (fieldId: string, selected: string, actual: string): boolean =>
  !selected || selected === 'any' || getOptionLabel(fieldId, selected) === actual;

const matchesText = (query: string, actual: string | undefined): boolean => {
  const trimmed = query.trim().toLowerCase();
  return !trimmed || (actual || '').toLowerCase().includes(trimmed);
};

const matchesTriState = (state: string, actual: boolean): boolean => {
  const triState = (state || 'any') as TriState;
  return triState === 'any' || (triState === 'yes') === actual;
};

const inRange = (value: number, range: RangeValue): boolean =>
  (range.min === '' || value >= Number(range.min)) && (range.max === '' || value <= Number(range.max));

export const matchesAdvancedFilters = (order: Order, values: FilterValues): boolean =>
  matchesPillLabels('company', asStringArray(values.company), order.company) &&
  matchesPillLabels('organization', asStringArray(values.organization), order.organization) &&
  matchesPillLabels('venue', asStringArray(values.venue), order.venue) &&
  matchesSelectLabel('deliveryLocation', asString(values.deliveryLocation), order.locationLabel) &&
  matchesPills(asStringArray(values.status), getOrderStatus(order)) &&
  matchesPills(asStringArray(values.paymentType), order.paymentType) &&
  matchesPills(asStringArray(values.deliveryMethod), order.deliveryMethod) &&
  matchesSelect(asString(values.round), order.roundType) &&
  matchesTriState(asString(values.linkedReservation), order.linkedReservation) &&
  inRange(order.itemCount, asRange(values.itemCount)) &&
  matchesTriState(asString(values.hasGuestNote), order.hasGuestNote) &&
  matchesTriState(asString(values.loyaltyPointsAwarded), order.loyaltyPointsAwarded) &&
  matchesText(asString(values.handledBy), order.handledBy) &&
  matchesSelect(asString(values.handledVia), order.handledVia) &&
  matchesPills(asStringArray(values.cancelReason), order.cancelReason) &&
  matchesTriState(asString(values.customerNotified), Boolean(order.customerNotified)) &&
  inRange(order.total, asRange(values.orderTotal)) &&
  (order.tipAmount === undefined || inRange(order.tipAmount, asRange(values.tip))) &&
  matchesPills(asStringArray(values.settlementTrack), order.settlementTrack) &&
  matchesPills(asStringArray(values.settlementStatus), order.settlementStatus) &&
  matchesPills(asStringArray(values.fiscalizationStatus), order.fiscalizationStatus);
