import { SubscriptionTransaction } from '../types/types';
import { DateRangeValue, FilterValues, RangeValue } from './types';

const asStringArray = (value: FilterValues[string]): string[] => (Array.isArray(value) ? value : []);
const asString = (value: FilterValues[string]): string => (typeof value === 'string' ? value : '');
const asRange = (value: FilterValues[string]): RangeValue =>
  value && typeof value === 'object' && 'min' in value ? (value as RangeValue) : { min: '', max: '' };
const asDateRange = (value: FilterValues[string]): DateRangeValue =>
  value && typeof value === 'object' && 'start' in value ? (value as DateRangeValue) : { start: '', end: '' };

const matchesPills = (selected: string[], actual: string) => !selected.length || selected.includes(actual);

export const matchesAdvancedFilters = (transaction: SubscriptionTransaction, values: FilterValues): boolean => {
  const date = asDateRange(values.date);
  if (date.start && transaction.date < date.start) return false;
  if (date.end && transaction.date > date.end) return false;

  if (!matchesPills(asStringArray(values.company), transaction.companyId)) return false;
  if (!matchesPills(asStringArray(values.type), transaction.type)) return false;
  if (!matchesPills(asStringArray(values.status), transaction.status)) return false;
  if (!matchesPills(asStringArray(values.card), transaction.cardBrand)) return false;

  const amount = asRange(values.amount);
  if (amount.min !== '' && transaction.amount < Number(amount.min)) return false;
  if (amount.max !== '' && transaction.amount > Number(amount.max)) return false;

  const invoiceIssued = asString(values.invoiceIssued);
  if (invoiceIssued === 'yes' && !transaction.invoice) return false;
  if (invoiceIssued === 'no' && transaction.invoice) return false;

  return true;
};
