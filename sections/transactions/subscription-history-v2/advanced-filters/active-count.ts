import { FILTER_FIELDS } from './schema';
import { DateRangeValue, FilterFieldType, FilterValue, FilterValues, RangeValue } from './types';

const isFieldActive = (type: FilterFieldType, value: FilterValue): boolean => {
  switch (type) {
    case 'pill':
      return Array.isArray(value) && value.length > 0;
    case 'select':
      return typeof value === 'string' && value !== 'any';
    case 'range': {
      const range = value as RangeValue;
      return Boolean(range?.min) || Boolean(range?.max);
    }
    case 'date-range': {
      const range = value as DateRangeValue;
      return Boolean(range?.start) || Boolean(range?.end);
    }
    default:
      return false;
  }
};

export const countActiveFilters = (values: FilterValues): number => FILTER_FIELDS.filter((field) => isFieldActive(field.type, values[field.id])).length;

/** The active filters as text, for the CSV export (Filters v5 §2.6). */
export const describeActiveFilters = (values: FilterValues): string[] =>
  FILTER_FIELDS.filter((field) => isFieldActive(field.type, values[field.id])).map((field) => {
    const value = values[field.id];
    if (Array.isArray(value)) return `${field.label}: ${value.join(' or ')}`;
    if (typeof value === 'string') return `${field.label}: ${value}`;
    const range = value as RangeValue & DateRangeValue;
    const from = range.min ?? range.start ?? '';
    const to = range.max ?? range.end ?? '';
    return `${field.label}: ${from || '…'} – ${to || '…'}`;
  });
