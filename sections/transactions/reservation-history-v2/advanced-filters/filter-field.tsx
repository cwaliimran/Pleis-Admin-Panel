'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FC } from 'react';
import { FILTER_ACTIVE_SOLID } from '../config/theme';
import SaBadge from './sa-badge';
import { FilterFieldDef, FilterOption, FilterValue, RangeValue, TriState } from './types';

const INACTIVE_CHIP = 'border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800';

const TRISTATE_OPTIONS: { value: TriState; label: string }[] = [
  { value: 'any', label: 'Any' },
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
];

const PillGroup: FC<{ options: FilterOption[]; value: string[]; onChange: (value: string[]) => void }> = ({ options, value, onChange }) => (
  <div className="flex flex-wrap gap-2">
    {options.map((option) => {
      const active = value.includes(option.value);
      return (
        <button
          key={option.value}
          type="button"
          aria-pressed={active}
          onClick={() => onChange(active ? value.filter((item) => item !== option.value) : [...value, option.value])}
          className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium transition ${active ? FILTER_ACTIVE_SOLID : INACTIVE_CHIP}`}
        >
          {option.label}
        </button>
      );
    })}
  </div>
);

const TriStateControl: FC<{ value: TriState; onChange: (value: TriState) => void }> = ({ value, onChange }) => (
  <div className="inline-flex rounded-md border border-gray-300 p-0.5 dark:border-gray-700">
    {TRISTATE_OPTIONS.map((option) => (
      <button
        key={option.value}
        type="button"
        aria-pressed={value === option.value}
        onClick={() => onChange(option.value)}
        className={`cursor-pointer rounded px-3 py-1 text-xs font-medium transition ${
          value === option.value ? FILTER_ACTIVE_SOLID : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
        }`}
      >
        {option.label}
      </button>
    ))}
  </div>
);

const RangeControl: FC<{ value: RangeValue; unit?: string; onChange: (value: RangeValue) => void }> = ({ value, unit, onChange }) => (
  <div className="flex items-center gap-2">
    <Input type="number" placeholder="Min" value={value.min} onChange={(e) => onChange({ ...value, min: e.target.value })} className="max-w-36" />
    <span className="text-muted-foreground text-sm">–</span>
    <Input type="number" placeholder="Max" value={value.max} onChange={(e) => onChange({ ...value, max: e.target.value })} className="max-w-36" />
    {unit && <span className="text-muted-foreground text-xs">{unit}</span>}
  </div>
);

const FilterControl: FC<{ field: FilterFieldDef; value: FilterValue; onChange: (value: FilterValue) => void }> = ({ field, value, onChange }) => {
  switch (field.type) {
    case 'pill':
      return <PillGroup options={field.options ?? []} value={value as string[]} onChange={onChange} />;
    case 'tristate':
      return <TriStateControl value={value as TriState} onChange={onChange} />;
    case 'range':
      return <RangeControl value={value as RangeValue} unit={field.unit} onChange={onChange} />;
    case 'text':
      return <Input value={value as string} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} />;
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
    default:
      return null;
  }
};

interface FilterFieldRowProps {
  field: FilterFieldDef;
  value: FilterValue;
  onChange: (value: FilterValue) => void;
}

export const FilterFieldRow: FC<FilterFieldRowProps> = ({ field, value, onChange }) => (
  <div>
    <div className="mb-2 flex items-center gap-1.5">
      <Label className="text-muted-foreground text-sm font-medium">{field.label}</Label>
      {field.superAdminOnly && <SaBadge />}
    </div>
    <FilterControl field={field} value={value} onChange={onChange} />
  </div>
);
