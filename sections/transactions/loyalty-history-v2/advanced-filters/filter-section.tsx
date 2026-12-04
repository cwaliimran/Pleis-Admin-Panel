'use client';

import { ChevronDown } from 'lucide-react';
import { FC, ReactNode } from 'react';
import { FilterFieldRow } from './filter-field';
import SaBadge from './sa-badge';
import { FilterSectionDef, FilterValues } from './types';

interface SectionShellProps {
  label: string;
  countLabel?: string;
  open: boolean;
  onToggle: () => void;
  superAdminOnly?: boolean;
  helperText?: string;
  children: ReactNode;
}

export const SectionShell: FC<SectionShellProps> = ({ label, countLabel, open, onToggle, superAdminOnly, helperText, children }) => (
  <div className="border-b border-gray-200 dark:border-gray-700">
    <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full cursor-pointer items-center justify-between gap-3 py-4 text-left">
      <span className="flex items-center gap-2">
        <ChevronDown className={`h-4 w-4 shrink-0 transition-transform duration-200 ${open ? '' : '-rotate-90'}`} />
        <span className="font-semibold">{label}</span>
        {superAdminOnly && <SaBadge />}
        {helperText && <span className="text-muted-foreground text-xs">{helperText}</span>}
      </span>
      {countLabel && <span className="text-muted-foreground text-xs">{countLabel}</span>}
    </button>

    <div className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
      <div className="overflow-hidden">
        <div className="space-y-4 pb-5">{children}</div>
      </div>
    </div>
  </div>
);

interface FilterSectionProps {
  section: FilterSectionDef;
  open: boolean;
  onToggle: () => void;
  showAll: boolean;
  disabled: boolean;
  values: FilterValues;
  onFieldChange: (fieldId: string, value: FilterValues[string]) => void;
}

const FilterSection: FC<FilterSectionProps> = ({ section, open, onToggle, showAll, disabled, values, onFieldChange }) => {
  const visibleFields = showAll ? section.fields : section.fields.filter((field) => field.primary);

  return (
    <SectionShell
      label={section.label}
      countLabel={disabled ? undefined : `${visibleFields.length} of ${section.fields.length}`}
      open={open}
      onToggle={onToggle}
      superAdminOnly={section.superAdminOnly}
      helperText={disabled ? section.disabledHelperText : undefined}
    >
      <div className={`space-y-4 ${disabled ? 'opacity-50' : ''}`}>
        {visibleFields.map((field) => (
          <FilterFieldRow key={field.id} field={field} values={values} onChange={(value) => onFieldChange(field.id, value)} disabled={disabled} />
        ))}
      </div>
    </SectionShell>
  );
};

export default FilterSection;
