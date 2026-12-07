'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { showSuccess } from '@/utils/toast';
import { Star } from 'lucide-react';
import { FC, useEffect, useMemo, useState } from 'react';
import { FILTER_ACTIVE_SOFT } from '../config/theme';
import { isFieldActive } from './active-count';
import { getDefaultFilterValues } from './default-values';
import { FilterFieldRow } from './filter-field';
import FilterSection from './filter-section';
import { DEFAULT_SAVED_VIEWS } from './saved-views';
import { FilterFacets, getScopedSections } from './schema';
import { FilterValue, FilterValues, SavedFilterView } from './types';

const SEARCH_SECTION_ID = 'search';

const CHIP_BASE = 'flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition';
const CHIP_INACTIVE = 'border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800';

interface ReservationFiltersPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  values: FilterValues;
  search: string;
  onApply: (values: FilterValues, search: string) => void;
  onClear: () => void;
  scopeCompanyId?: string;
  facets?: FilterFacets;
}

const ReservationFiltersPanel: FC<ReservationFiltersPanelProps> = ({ open, onOpenChange, values, search, onApply, onClear, scopeCompanyId, facets }) => {
  const [draft, setDraft] = useState<FilterValues>(values);
  const [draftSearch, setDraftSearch] = useState(search);
  const [savedViews, setSavedViews] = useState<SavedFilterView[]>(DEFAULT_SAVED_VIEWS);
  const [activeViewId, setActiveViewId] = useState<string | null>(null);
  const [showAllFilters, setShowAllFilters] = useState(false);
  const [collapsedSectionIds, setCollapsedSectionIds] = useState<string[]>([]);

  useEffect(() => {
    if (open) {
      setDraft(values);
      setDraftSearch(search);
    }
  }, [open, values, search]);

  const sections = useMemo(() => getScopedSections(scopeCompanyId, facets), [scopeCompanyId, facets]);

  const visibleSections = sections
    .map((section) => ({
      section,
      fields: showAllFilters ? section.fields : section.fields.filter((field) => field.primary || isFieldActive(field, draft[field.id])),
    }))
    .filter(({ fields }) => fields.length > 0);

  const totalFieldCount = sections.reduce((count, section) => count + section.fields.length, 0);
  const shownFieldCount = visibleSections.reduce((count, { fields }) => count + fields.length, 0);
  const hiddenFieldCount = totalFieldCount - shownFieldCount;

  const isSectionOpen = (sectionId: string) => !collapsedSectionIds.includes(sectionId);

  const toggleSection = (sectionId: string) =>
    setCollapsedSectionIds((prev) => (prev.includes(sectionId) ? prev.filter((id) => id !== sectionId) : [...prev, sectionId]));

  const handleFieldChange = (fieldId: string, value: FilterValue) => {
    setDraft((prev) => ({ ...prev, [fieldId]: value }));
    setActiveViewId(null);
  };

  const handleSelectView = (view: SavedFilterView) => {
    setDraft(view.values);
    setActiveViewId(view.id);
  };

  const handleSaveCurrentAsView = () => {
    const view: SavedFilterView = { id: `view-${Date.now()}`, label: `Custom view ${savedViews.length + 1}`, values: draft };
    setSavedViews((prev) => [...prev, view]);
    setActiveViewId(view.id);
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
        <SheetHeader className="border-b border-gray-200 dark:border-gray-700">
          <SheetTitle>Filters — Reservations</SheetTitle>
        </SheetHeader>

        <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 px-4 py-3 dark:border-gray-700">
          <span className="text-muted-foreground mr-1 text-xs font-semibold tracking-wide uppercase">Saved views</span>
          {savedViews.map((view) => (
            <button
              key={view.id}
              type="button"
              aria-pressed={activeViewId === view.id}
              onClick={() => handleSelectView(view)}
              className={`${CHIP_BASE} ${activeViewId === view.id ? FILTER_ACTIVE_SOFT : CHIP_INACTIVE}`}
            >
              {view.starred && <Star className="h-3 w-3 fill-current text-amber-500" />}
              {view.label}
            </button>
          ))}
          <button type="button" onClick={handleSaveCurrentAsView} className={`${CHIP_BASE} ${CHIP_INACTIVE} border-dashed`}>
            + Save current as view
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4">
          {(hiddenFieldCount > 0 || showAllFilters) && (
            <button
              type="button"
              onClick={() => setShowAllFilters((prev) => !prev)}
              className="text-muted-foreground hover:text-foreground w-full cursor-pointer border-b border-gray-200 py-3 text-center text-sm font-medium transition dark:border-gray-700"
            >
              {showAllFilters ? 'Show fewer filters' : `Show all filters — ${hiddenFieldCount} more`}
            </button>
          )}

          <FilterSection
            label="Search"
            shownCount={1}
            totalCount={1}
            open={isSectionOpen(SEARCH_SECTION_ID)}
            onToggle={() => toggleSection(SEARCH_SECTION_ID)}
          >
            <div>
              <Label htmlFor="reservation-filter-search" className="text-muted-foreground mb-2 block text-sm font-medium">
                Search
              </Label>
              <Input
                id="reservation-filter-search"
                type="search"
                value={draftSearch}
                onChange={(event) => setDraftSearch(event.target.value)}
                placeholder="Guest name, phone, voucher code, access code, confirmation no..."
              />
            </div>
          </FilterSection>

          {visibleSections.map(({ section, fields }) => (
            <FilterSection
              key={section.id}
              label={section.label}
              shownCount={fields.length}
              totalCount={section.fields.length}
              open={isSectionOpen(section.id)}
              onToggle={() => toggleSection(section.id)}
            >
              {fields.map((field) => (
                <FilterFieldRow key={field.id} field={field} value={draft[field.id]} onChange={(value) => handleFieldChange(field.id, value)} />
              ))}
            </FilterSection>
          ))}
        </div>

        <SheetFooter className="grid grid-cols-2 gap-3 border-t border-gray-200 dark:border-gray-700">
          <Button variant="outline" onClick={handleClearAll}>
            Clear all
          </Button>
          <Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={handleApply}>
            Apply filters
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};

export default ReservationFiltersPanel;
