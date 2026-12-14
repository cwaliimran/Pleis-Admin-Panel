'use client';

import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { FC, useEffect, useState } from 'react';
import { getDefaultFilterValues } from './default-values';
import { FilterFieldRow } from './filter-field';
import { FILTER_FIELDS } from './schema';
import { FilterValues } from './types';

interface SubscriptionFiltersPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  values: FilterValues;
  onApply: (values: FilterValues) => void;
  onClear: () => void;
  isOrganizer?: boolean;
  /** Companies with subscription payments (live, from the API). */
  companyOptions?: { value: string; label: string }[];
}

const SubscriptionFiltersPanel: FC<SubscriptionFiltersPanelProps> = ({ open, onOpenChange, values, onApply, onClear, isOrganizer = false, companyOptions = [] }) => {
  const [draft, setDraft] = useState<FilterValues>(values);
  const fields = (isOrganizer ? FILTER_FIELDS.filter((field) => !field.superAdminOnly) : FILTER_FIELDS).map((field) =>
    field.id === 'company' ? { ...field, options: companyOptions } : field
  );

  useEffect(() => {
    if (open) setDraft(values);
  }, [open, values]);

  const handleApply = () => {
    onApply(draft);
    onOpenChange(false);
  };

  const handleClearAll = () => {
    setDraft(getDefaultFilterValues());
    onClear();
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="dark:bg-secondary flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b border-gray-200 dark:border-neutral-800">
          <SheetTitle className="text-xl font-bold">Filters</SheetTitle>
        </SheetHeader>

        <div className="flex-1 space-y-5 overflow-y-auto p-4">
          {fields.map((field) => (
            <FilterFieldRow
              key={field.id}
              field={field}
              value={draft[field.id]}
              onChange={(value) => setDraft((prev) => ({ ...prev, [field.id]: value }))}
            />
          ))}
        </div>

        <SheetFooter className="grid grid-cols-2 gap-3 border-t border-gray-200 p-5 dark:border-neutral-800">
          <Button variant="outline" className="h-12 font-bold" onClick={handleClearAll}>
            Clear all
          </Button>
          <Button className="h-12 bg-blue-600 font-bold text-white hover:bg-blue-700" onClick={handleApply}>
            Apply filters
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};

export default SubscriptionFiltersPanel;
