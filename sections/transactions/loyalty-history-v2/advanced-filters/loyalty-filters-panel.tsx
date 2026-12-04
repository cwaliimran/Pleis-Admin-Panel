'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { showSuccess } from '@/utils/toast';
import { Star } from 'lucide-react';
import { FC, useEffect, useState } from 'react';
import { FILTER_ACTIVE_SOFT } from '../config/theme';
import { defaultValueForType, getDefaultFilterValues } from './default-values';
import FilterSection, { SectionShell } from './filter-section';
import { DEFAULT_SAVED_VIEWS } from './saved-views';
import {
  FILTER_SECTIONS,
  getFieldById,
  isSectionDisabled,
  PRIMARY_FIELD_COUNT,
  SEARCH_PLACEHOLDER,
  TOTAL_FIELD_COUNT,
} from './schema';
import { FilterValues, SavedFilterView } from './types';

const SEARCH_SECTION_ID = 'search';
const ALL_SECTION_IDS = [SEARCH_SECTION_ID, ...FILTER_SECTIONS.map((section) => section.id)];
const HIDDEN_FIELD_COUNT = TOTAL_FIELD_COUNT - PRIMARY_FIELD_COUNT;

const CHIP_IDLE = 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-transparent dark:text-gray-200 dark:hover:bg-gray-800';

interface LoyaltyFiltersPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  values: FilterValues;
  search: string;
  onApply: (values: FilterValues, search: string) => void;
  onClear: () => void;
}

const LoyaltyFiltersPanel: FC<LoyaltyFiltersPanelProps> = ({ open, onOpenChange, values, search, onApply, onClear }) => {
  const [draft, setDraft] = useState<FilterValues>(values);
  const [draftSearch, setDraftSearch] = useState(search);
  const [openSectionIds, setOpenSectionIds] = useState<string[]>(ALL_SECTION_IDS);
  const [showAll, setShowAll] = useState(false);
  const [savedViews, setSavedViews] = useState<SavedFilterView[]>(DEFAULT_SAVED_VIEWS);
  const [activeViewId, setActiveViewId] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setDraft(values);
      setDraftSearch(search);
    }
  }, [open, values, search]);

  const toggleSection = (sectionId: string) =>
    setOpenSectionIds((prev) => (prev.includes(sectionId) ? prev.filter((id) => id !== sectionId) : [...prev, sectionId]));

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
    onApply(draft, draftSearch);
    onOpenChange(false);
  };

  const handleClearAll = () => {
    setDraft(getDefaultFilterValues());
    setDraftSearch('');
    setActiveViewId(null);
    onClear();
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="dark:bg-secondary flex w-full flex-col gap-0 p-0 sm:max-w-xl">
        <SheetHeader className="border-b border-gray-200 px-5 py-4 dark:border-gray-700">
          <SheetTitle className="text-lg">Filters — Loyalty history</SheetTitle>
        </SheetHeader>

        <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 px-5 py-3 dark:border-gray-700">
          <span className="text-muted-foreground mr-1 text-[11px] font-semibold tracking-wider uppercase">Saved views</span>
          {savedViews.map((savedView) => (
            <button
              key={savedView.id}
              type="button"
              onClick={() => handleSelectView(savedView)}
              className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                activeViewId === savedView.id ? FILTER_ACTIVE_SOFT : CHIP_IDLE
              }`}
            >
              {savedView.starred && <Star className="h-3 w-3 fill-current text-amber-500" />}
              {savedView.label}
            </button>
          ))}
          <button
            type="button"
            onClick={handleSaveCurrentAsView}
            className="cursor-pointer rounded-full border border-dashed border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600 transition hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            + Save current as view
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            aria-expanded={showAll}
            className="text-muted-foreground hover:text-foreground w-full cursor-pointer border-b border-gray-200 py-3 text-center text-xs font-medium transition dark:border-gray-700"
          >
            {showAll ? 'Show fewer filters' : `Show all filters — ${HIDDEN_FIELD_COUNT} more`}
          </button>

          <SectionShell label="Search" countLabel="1 of 1" open={openSectionIds.includes(SEARCH_SECTION_ID)} onToggle={() => toggleSection(SEARCH_SECTION_ID)}>
            <div>
              <Label htmlFor="loyalty-filter-search" className="mb-1.5 text-sm font-medium">
                Search
              </Label>
              <Input
                id="loyalty-filter-search"
                type="search"
                value={draftSearch}
                onChange={(event) => setDraftSearch(event.target.value)}
                placeholder={SEARCH_PLACEHOLDER}
              />            </div>
          </SectionShell>

          {FILTER_SECTIONS.map((section) => (
            <FilterSection
              key={section.id}
              section={section}
              open={openSectionIds.includes(section.id)}
              onToggle={() => toggleSection(section.id)}
              showAll={showAll}
              disabled={isSectionDisabled(section, draft)}
              values={draft}
              onFieldChange={handleFieldChange}
            />
          ))}
        </div>

        <SheetFooter className="flex-row gap-3 border-t border-gray-200 px-5 py-4 dark:border-gray-700">
          <Button variant="outline" className="flex-1" onClick={handleClearAll}>
            Clear all
          </Button>
          <Button className="flex-1 bg-blue-600 text-white hover:bg-blue-700" onClick={handleApply}>
            Apply filters
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};

export default LoyaltyFiltersPanel;
