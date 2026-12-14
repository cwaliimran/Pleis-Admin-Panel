'use client';

import { Checkbox } from '@/components/ui/checkbox';
import { FC, ReactNode } from 'react';
import { filterOptionLabel } from './filter-label';

interface FilterOptionListProps {
  options: { value: string; label: string; superAdminOnly?: boolean }[];
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
  /** Shown next to an option only superadmin sees. */
  superAdminBadge?: ReactNode;
}

/** Multi-select filter options as checkbox rows, in the style of the app's other filter screens. */
const FilterOptionList: FC<FilterOptionListProps> = ({ options, value, onChange, disabled, superAdminBadge }) => (
  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
    {options.map((option) => {
      const checked = value.includes(option.value);
      return (
        <label
          key={option.value}
          className={`flex min-h-11 items-center gap-3 rounded-lg bg-gray-50 px-3 py-2 transition-colors dark:bg-neutral-800 ${
            disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:bg-gray-100 dark:hover:bg-neutral-700'
          }`}
        >
          <Checkbox
            checked={checked}
            disabled={disabled}
            onCheckedChange={() => onChange(checked ? value.filter((item) => item !== option.value) : [...value, option.value])}
            className="h-5 w-5"
          />
          <span className="flex-1 text-sm text-gray-900 dark:text-gray-100">{filterOptionLabel(option)}</span>
          {option.superAdminOnly && superAdminBadge}
        </label>
      );
    })}
  </div>
);

export default FilterOptionList;
