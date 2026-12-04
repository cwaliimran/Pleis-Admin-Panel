export type FilterFieldType = 'pill' | 'select' | 'text' | 'range' | 'tristate';

export type TriState = 'any' | 'yes' | 'no';

export interface RangeValue {
  min: string;
  max: string;
}

export interface FilterOption {
  value: string;
  label: string;
  companyId?: string;
}

export interface FilterFieldDef {
  id: string;
  label: string;
  type: FilterFieldType;
  options?: FilterOption[];
  placeholder?: string;
  unit?: string;
  primary?: boolean;
  superAdminOnly?: boolean;
}

export interface FilterSectionDef {
  id: string;
  label: string;
  fields: FilterFieldDef[];
}

export type FilterValue = string[] | string | RangeValue;

export type FilterValues = Record<string, FilterValue>;

export interface SavedFilterView {
  id: string;
  label: string;
  starred?: boolean;
  values: FilterValues;
}
