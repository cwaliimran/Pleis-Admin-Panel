import { FILTER_SECTIONS } from './schema';
import { FilterFieldType, FilterValue, FilterValues } from './types';

export const defaultValueForType = (type: FilterFieldType): FilterValue => {
  switch (type) {
    case 'pill':
      return [];
    case 'select':
    case 'tristate':
      return 'any';
    case 'range':
      return { min: '', max: '' };
    default:
      return '';
  }
};

export const getDefaultFilterValues = (): FilterValues =>
  Object.fromEntries(FILTER_SECTIONS.flatMap((section) => section.fields).map((field) => [field.id, defaultValueForType(field.type)]));
