'use client';

import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { showSuccess } from '@/utils/toast';
import { Star } from 'lucide-react';
import { FC, useEffect, useState } from 'react';
import { FILTER_ACTIVE_SOFT } from '../config/theme';
import { defaultValueForType, getDefaultFilterValues } from './default-values';
import FilterSection from './filter-section';
import { getFieldById, FILTER_SECTIONS } from './schema';
import { DEFAULT_SAVED_VIEWS } from './saved-views';
import { FilterOption, FilterValues, SavedFilterView } from './types';

interface TransactionFiltersPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  values: FilterValues;
  isOrganizer: boolean;
  onApply: (values: FilterValues) => void;
  onClear: () => void;
  /** Organizations the caller may see (API facets); value = organization id. */
  organizationOptions?: FilterOption[];
}

const VISIBLE_FILTERS = new Set([
  'search',
  'organization',
  'module',
  'status',
  'paymentMethod',
  'settlementTrack',
  'settlementStatus',
  'fiscalizationStatus',
  'grossAmount',
]);

const LEDGER_SECTIONS = FILTER_SECTIONS.map((section) => ({
  ...section,
  fields: section.fields
    .filter((field) => VISIBLE_FILTERS.has(field.id))
    .map((field) => {
      if (field.id === 'organization') return { ...field, disabledWhen: undefined, optionsFor: undefined };
      if (field.id === 'paymentMethod') return { ...field, label: 'Instrument', options: field.options?.filter(({ value }) => value !== 'mixed') };
      return field;
    }),
})).filter((section) => section.fields.length);

const TransactionFiltersPanel: FC<TransactionFiltersPanelProps> = ({
  open,
  onOpenChange,
  values,
  isOrganizer,
  onApply,
  onClear,
  organizationOptions: scopeOrganizations = [],
}) => {
  const [draft, setDraft] = useState<FilterValues>(values);
  const [closedSections, setClosedSections] = useState<string[]>([]);
  const [savedViews, setSavedViews] = useState<SavedFilterView[]>(DEFAULT_SAVED_VIEWS);
  const [activeViewId, setActiveViewId] = useState<string | null>(null);
  const organizationOptions = [{ value: 'any', label: 'All organizations' }, ...scopeOrganizations];
  const gross = draft.grossAmount;
  const invalidGross = Boolean(
    gross && typeof gross === 'object' && 'min' in gross && gross.min !== '' && gross.max !== '' && Number(gross.min) > Number(gross.max)
  );

  useEffect(() => {
    if (open) setDraft(values);
  }, [open, values]);

  const handleFieldChange = (fieldId: string, value: FilterValues[string]) => {
    setDraft((prev) => {
      const next = { ...prev, [fieldId]: value };
      getFieldById(fieldId)?.resets?.forEach((resetId) => {
        const resetField = getFieldById(resetId);
        if (resetField) next[resetId] = defaultValueForType(resetField.type);
      });
      return next;
    });
    setActiveViewId(null);
  };

  const handleSelectView = (view: SavedFilterView) => {
    setDraft(view.values);
    setActiveViewId(view.id);
  };

  const handleSaveCurrentAsView = () => {
    const newView: SavedFilterView = { id: `view-${Date.now()}`, label: `Custom view ${savedViews.length + 1}`, values: draft };
    setSavedViews((prev) => [...prev, newView]);
    setActiveViewId(newView.id);
    showSuccess('Saved current filters as a view');
  };

  const handleApply = () => {
    onApply(draft);
    onOpenChange(false);
  };

  const handleClearAll = () => {
    const cleared = getDefaultFilterValues();
    setDraft(cleared);
    setActiveViewId(null);
    onClear();
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="dark:bg-secondary flex w-full flex-col gap-0 p-0 sm:max-w-xl md:max-w-2xl">
        <SheetHeader className="border-b border-gray-200 dark:border-neutral-800">
          <SheetTitle className="text-xl font-bold">Filters — All transactions</SheetTitle>
          <SheetDescription className="sr-only">Choose filters for the transaction list.</SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-4">
          <div className="border-b border-gray-200 py-4 dark:border-neutral-800">
            <p className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">Saved views</p>
            <div className="flex flex-wrap items-center gap-2">
              {savedViews.map((savedView) => (
                <button
                  key={savedView.id}
                  type="button"
                  onClick={() => handleSelectView(savedView)}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                    activeViewId === savedView.id
                      ? FILTER_ACTIVE_SOFT
                      : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:border-neutral-700 dark:bg-transparent dark:text-gray-200 dark:hover:bg-neutral-800'
                  }`}
                >
                  {savedView.starred && <Star className="h-3 w-3 fill-current text-amber-500" />}
                  {savedView.label}
                </button>
              ))}
              <button
                type="button"
                onClick={handleSaveCurrentAsView}
                className="cursor-pointer rounded-full border border-dashed border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600 transition hover:bg-gray-50 dark:border-neutral-700 dark:text-gray-300 dark:hover:bg-neutral-800"
              >
                + Save current as view
              </button>
            </div>
          </div>

          {LEDGER_SECTIONS.filter((section) => !isOrganizer || section.id !== 'scope').map((section) => (
            <FilterSection
              key={section.id}
              section={
                section.id === 'scope' ? { ...section, fields: section.fields.map((field) => ({ ...field, options: organizationOptions })) } : section
              }
              open={!closedSections.includes(section.id)}
              onToggle={() =>
                setClosedSections((previous) =>
                  previous.includes(section.id) ? previous.filter((id) => id !== section.id) : [...previous, section.id]
                )
              }
              disabled={false}
              values={draft}
              onFieldChange={handleFieldChange}
            />
          ))}
        </div>

        {invalidGross && (
          <p role="alert" className="text-destructive px-4 pb-2 text-sm">
            Minimum gross must be on or below maximum gross.
          </p>
        )}

        <SheetFooter className="grid grid-cols-2 gap-3 border-t border-gray-200 p-5 dark:border-neutral-800">
          <Button variant="outline" className="h-12 font-bold" onClick={handleClearAll}>
            Clear all
          </Button>
          <Button className="h-12 bg-blue-600 font-bold text-white hover:bg-blue-700" disabled={invalidGross} onClick={handleApply}>
            Apply filters
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};

export default TransactionFiltersPanel;
