'use client';

import { ChevronDown } from 'lucide-react';
import { FC, ReactNode } from 'react';

interface FilterSectionProps {
  label: string;
  shownCount: number;
  totalCount: number;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}

const FilterSection: FC<FilterSectionProps> = ({ label, shownCount, totalCount, open, onToggle, children }) => (
  <section className="border-b border-gray-200 last:border-b-0 dark:border-neutral-800">
    <button
      type="button"
      aria-expanded={open}
      onClick={onToggle}
      className="flex w-full cursor-pointer items-center justify-between gap-3 py-4 text-left"
    >
      <span className="flex items-center gap-2">
        <ChevronDown className={`h-4 w-4 shrink-0 transition-transform duration-200 ${open ? '' : '-rotate-90'}`} />
        <span className="text-base font-bold">{label}</span>
      </span>
      <span className="text-muted-foreground text-xs">
        {shownCount} of {totalCount}
      </span>
    </button>

    <div className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
      <div className="overflow-hidden">
        <div className="space-y-5 pb-5">{children}</div>
      </div>
    </div>
  </section>
);

export default FilterSection;
