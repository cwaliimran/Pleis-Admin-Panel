import { FILTER_FIELDS } from './schema';
import { FilterFieldType, FilterValue, FilterValues } from './types';

export const defaultValueForType = (type: FilterFieldType): FilterValue => {
  switch (type) {
    case 'pill':
      return [];
    case 'select':
      return 'any';
    case 'range':
      return { min: '', max: '' };
    case 'date-range':
      return { start: '', end: '' };
    default:
      return '';
  }
};

export const getDefaultFilterValues = (): FilterValues =>
  FILTER_FIELDS.reduce<FilterValues>((values, field) => ({ ...values, [field.id]: defaultValueForType(field.type) }), {});
