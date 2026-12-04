import { Reservation } from '../types/types';
import { getOptionLabel } from './schema';
import { FilterValues, RangeValue, TriState } from './types';

const asStringArray = (value: FilterValues[string]): string[] => (Array.isArray(value) ? value : []);
const asString = (value: FilterValues[string]): string => (typeof value === 'string' ? value : '');
const asRange = (value: FilterValues[string]): RangeValue =>
  value && typeof value === 'object' && !Array.isArray(value) ? value : { min: '', max: '' };

const matchesPills = (selected: string[], actual: string | null | undefined): boolean => !selected.length || (!!actual && selected.includes(actual));

const matchesPillLabels = (fieldId: string, selected: string[], actual: string): boolean =>
  !selected.length || selected.some((value) => getOptionLabel(fieldId, value) === actual);

const matchesSelect = (selected: string, actual: string | null | undefined): boolean => !selected || selected === 'any' || selected === actual;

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

const matchesVoucherRange = (reservation: Reservation, range: RangeValue, pick: (voucher: NonNullable<Reservation['voucher']>) => number): boolean =>
  !reservation.voucher || inRange(pick(reservation.voucher), range);

export const matchesAdvancedFilters = (reservation: Reservation, values: FilterValues): boolean =>
  matchesPillLabels('company', asStringArray(values.company), reservation.company) &&
  matchesPillLabels('organization', asStringArray(values.organization), reservation.organization) &&
  matchesPillLabels('venue', asStringArray(values.venue), reservation.venue) &&
  matchesSelect(asString(values.reservationType), reservation.reservationTypeCategory) &&
  matchesPills(asStringArray(values.action), reservation.action) &&
  matchesPills(asStringArray(values.status), reservation.status) &&
  matchesPills(asStringArray(values.condition), reservation.condition) &&
  inRange(reservation.guests, asRange(values.partySize)) &&
  matchesText(asString(values.table), reservation.table) &&
  matchesTriState(asString(values.hasGuestNote), reservation.hasGuestNote) &&
  matchesTriState(asString(values.autoConfirmed), reservation.autoConfirmed) &&
  matchesTriState(asString(values.hasRejectionReason), reservation.hasRejectionReason) &&
  matchesText(asString(values.contactPhone), reservation.contactPhone) &&
  matchesText(asString(values.confirmedBy), reservation.staffLabel) &&
  matchesText(asString(values.checkedInBy), reservation.staffLabel) &&
  matchesText(asString(values.closedBy), reservation.staffLabel) &&
  matchesSelect(asString(values.staffActionVia), reservation.staffVia) &&
  matchesVoucherRange(reservation, asRange(values.prepaidAmount), (voucher) => voucher.prepaidAmount) &&
  matchesPills(asStringArray(values.voucherStatus), reservation.voucher?.status) &&
  matchesVoucherRange(reservation, asRange(values.voucherBalance), (voucher) => voucher.balance) &&
  matchesText(asString(values.voucherCode), reservation.voucher?.code) &&
  matchesPills(asStringArray(values.settlementStatus), reservation.settlementStatus);
