'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Download, Search } from 'lucide-react';
import { FC } from 'react';
import { FILTER_ACTIVE_SOLID } from '../../config/theme';
import { QUICK_FILTER_OPTIONS, QuickFilter } from './filters';

interface SubscriptionHistoryFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  quickFilters: QuickFilter[];
  onToggleQuickFilter: (value: QuickFilter) => void;
  onExport: () => void;
}

const SubscriptionHistoryFilters: FC<SubscriptionHistoryFiltersProps> = ({ search, onSearchChange, quickFilters, onToggleQuickFilter, onExport }) => (
  <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
    <div className="relative flex-1">
      <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
      <Input
        type="search"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Search company, description or invoice number..."
        className="h-10 pl-9"
      />
    </div>

    <div className="flex flex-wrap items-center gap-2">
      {QUICK_FILTER_OPTIONS.map((option) => {
        const active = quickFilters.includes(option.value);
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onToggleQuickFilter(option.value)}
            className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition ${
              active
                ? FILTER_ACTIVE_SOLID
                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-transparent dark:text-gray-200 dark:hover:bg-gray-800'
            }`}
          >
            {option.label}
          </button>
        );
      })}

      <Button variant="outline" className="flex items-center gap-2" onClick={onExport}>
        <Download className="h-4 w-4" />
        Export CSV
      </Button>
    </div>
  </div>
);

export default SubscriptionHistoryFilters;
