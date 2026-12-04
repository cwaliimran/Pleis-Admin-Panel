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
