export type FilterFieldType = 'pill' | 'select' | 'range' | 'date-range';

export interface RangeValue {
  min: string;
  max: string;
}

export interface DateRangeValue {
  start: string;
  end: string;
}

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterFieldDef {
  id: string;
  label: string;
  type: FilterFieldType;
  options?: FilterOption[];
  superAdminOnly?: boolean;
}

export type FilterValue = string[] | string | RangeValue | DateRangeValue;

export type FilterValues = Record<string, FilterValue>;
