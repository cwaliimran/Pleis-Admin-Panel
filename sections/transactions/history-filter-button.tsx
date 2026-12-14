'use client';

import { Button } from '@/components/ui/button';
import { SlidersHorizontal } from 'lucide-react';

interface HistoryFilterButtonProps {
  activeCount: number;
  onClick: () => void;
}

export default function HistoryFilterButton({ activeCount, onClick }: HistoryFilterButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      onClick={onClick}
      className="h-9 self-start rounded-full border-gray-300 bg-white text-black hover:bg-gray-50 hover:text-black dark:border-gray-600 dark:bg-white dark:text-black dark:hover:bg-gray-100"
    >
      <SlidersHorizontal className="size-4" />
      <span>Filter</span>
      {activeCount > 0 && <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs font-semibold text-white">{activeCount}</span>}
    </Button>
  );
}
