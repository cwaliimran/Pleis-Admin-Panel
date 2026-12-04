'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FC } from 'react';
import { FILTER_ACTIVE_SOLID } from '../config/theme';
import DatePicker from './date-picker';
import SaBadge from './sa-badge';
import { DateRangeValue, FilterFieldDef, FilterOption, FilterValue, RangeValue } from './types';

const PillGroup: FC<{ options: FilterOption[]; value: string[]; onChange: (value: string[]) => void }> = ({ options, value, onChange }) => (
  <div className="flex flex-wrap gap-2">
    {options.map((option) => {
      const active = value.includes(option.value);
      return (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(active ? value.filter((v) => v !== option.value) : [...value, option.value])}
          className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium transition ${
            active
              ? FILTER_ACTIVE_SOLID
              : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-transparent dark:text-gray-200 dark:hover:bg-gray-800'
          }`}
        >
          {option.label}
        </button>
      );
    })}
  </div>
);

const FilterFieldControl: FC<{ field: FilterFieldDef; value: FilterValue; onChange: (value: FilterValue) => void }> = ({ field, value, onChange }) => {
  switch (field.type) {
    case 'pill':
      return <PillGroup options={field.options || []} value={value as string[]} onChange={onChange} />;

    case 'select':
      return (
        <Select value={value as string} onValueChange={onChange}>
          <SelectTrigger className="w-full cursor-pointer">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {field.options?.map((option) => (
              <SelectItem key={option.value} value={option.value} className="cursor-pointer">
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );

    case 'range': {
      const range = value as RangeValue;
      return (
        <div className="grid grid-cols-2 gap-2">
          <Input type="number" placeholder="min" value={range.min} onChange={(e) => onChange({ ...range, min: e.target.value })} />
          <Input type="number" placeholder="max" value={range.max} onChange={(e) => onChange({ ...range, max: e.target.value })} />
        </div>
      );
    }

    case 'date-range': {
      const range = value as DateRangeValue;
      return (
        <div className="grid grid-cols-2 gap-2">
          <DatePicker
            placeholder="From"
            ariaLabel={`${field.label} from`}
            value={range.start}
            max={range.end || undefined}
            onChange={(start) => onChange({ ...range, start })}
          />
          <DatePicker
            placeholder="To"
            ariaLabel={`${field.label} to`}
            value={range.end}
            min={range.start || undefined}
            onChange={(end) => onChange({ ...range, end })}
          />
        </div>
      );
    }

    default:
      return null;
  }
};

export const FilterFieldRow: FC<{ field: FilterFieldDef; value: FilterValue; onChange: (value: FilterValue) => void }> = ({ field, value, onChange }) => (
  <div>
    <div className="mb-2 flex items-center gap-1.5">
      <Label className="text-sm font-medium">{field.label}</Label>
      {field.superAdminOnly && <SaBadge />}
    </div>
    <FilterFieldControl field={field} value={value} onChange={onChange} />
  </div>
);
