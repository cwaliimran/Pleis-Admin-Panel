import { FILTER_SECTIONS } from './schema';
import { FilterFieldDef, FilterValue, FilterValues, RangeValue } from './types';

export const isFieldActive = (field: FilterFieldDef, value: FilterValue | undefined): boolean => {
  switch (field.type) {
    case 'pill':
      return Array.isArray(value) && value.length > 0;
    case 'select':
    case 'tristate':
      return typeof value === 'string' && value !== 'any';
    case 'text':
      return typeof value === 'string' && value.trim() !== '';
    case 'range': {
      const range = value as RangeValue | undefined;
      return Boolean(range?.min || range?.max);
    }
    default:
      return false;
  }
};

export const countActiveFilters = (values: FilterValues): number =>
  FILTER_SECTIONS.flatMap((section) => section.fields).filter((field) => isFieldActive(field, values[field.id])).length;
