'use client';

import TableHeadCustom from '@/components/table/table-head-custom';
import { Card } from '@/components/ui/card';
import { Table } from '@/components/ui/table';
import TableBodyWrapper from '@/components/ui/table-body-wrapper';
import { useBoolean } from '@/hooks/useBoolean';
import { useTableSort } from '@/hooks/useTableSort';
import { FC } from 'react';
import HistoryFilterButton from '../../../history-filter-button';
import { countActiveFilters, FilterValues, LoyaltyFiltersPanel } from '../../advanced-filters';
import type { FilterFacets } from '../../advanced-filters/schema';
import { LoyaltyEntry } from '../../types/types';
import LoyaltyHistoryFilters from '../filters/loyalty-history-filters';
import LoyaltyHistoryPagination from '../pagination/loyalty-history-pagination';
import LoyaltyHistoryTableRow from './loyalty-history-table-row';

const HEAD_LABEL = [
  { id: 'scope', label: 'Scope', align: 'left', className: 'w-[140px]' },
  { id: 'user', label: 'User', align: 'left', className: 'w-[180px]' },
  { id: 'entryId', label: 'Entry ID', align: 'left', className: 'w-[190px]' },
  { id: 'entry', label: 'Entry', align: 'left', className: 'w-[150px]' },
  { id: 'source', label: 'Source', align: 'left', className: 'w-[230px]' },
  { id: 'points', label: 'Points', align: 'left', className: 'w-[130px]' },
  { id: 'balanceAfter', label: 'Balance after', align: 'left', className: 'w-[120px]' },
  { id: 'reward', label: 'Reward', align: 'left', className: 'w-[200px]' },
  { id: 'timestamp', label: 'Timestamp', align: 'left', sortable: true, sortKey: 'timestamp', className: 'w-[150px]' },
  { id: 'actions', label: '', align: 'center', className: 'w-[64px]' },
];

interface LoyaltyHistoryTableProps {
  data: LoyaltyEntry[];
  loading?: boolean;
  currentPage: number;
  totalPages: number;
  shownCount: number;
  onPageChange: (page: number) => void;
  onView: (item: LoyaltyEntry) => void;
  dateBasis: string;
  onDateBasisChange: (value: string) => void;
  fromDate: string;
  toDate: string;
  onDateRangeChange: (from: string, to: string) => void;
  search: string;
  advancedFilters: FilterValues;
  onApplyAdvancedFilters: (values: FilterValues, search: string) => void;
  onClearAdvancedFilters: () => void;
  isOrganizer?: boolean;
  facets?: FilterFacets;
}

const LoyaltyHistoryTable: FC<LoyaltyHistoryTableProps> = ({
  data,
  loading,
  currentPage,
  totalPages,
  shownCount,
  onPageChange,
  onView,
  dateBasis,
  onDateBasisChange,
  fromDate,
  toDate,
  onDateRangeChange,
  search,
  advancedFilters,
  onApplyAdvancedFilters,
  onClearAdvancedFilters,
  isOrganizer = false,
  facets,
}) => {
  const { sortedData, sortConfig, handleSort } = useTableSort({ data });
  const advancedFiltersPanel = useBoolean(false);
  const activeAdvancedFilterCount = countActiveFilters(advancedFilters) + Number(Boolean(search.trim()));

  return (
    <Card className="dark:bg-secondary my-5 gap-4 px-2 shadow-md md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xl font-semibold">Point movements</h3>

        <HistoryFilterButton activeCount={activeAdvancedFilterCount} onClick={advancedFiltersPanel.onTrue} />
      </div>

      <div className="border-b py-4">
        <LoyaltyHistoryFilters dateBasis={dateBasis} onDateBasisChange={onDateBasisChange} fromDate={fromDate} toDate={toDate} onDateRangeChange={onDateRangeChange} />
      </div>

      <LoyaltyFiltersPanel
        open={advancedFiltersPanel.value}
        onOpenChange={advancedFiltersPanel.setValue}
        values={advancedFilters}
        search={search}
        onApply={onApplyAdvancedFilters}
        onClear={onClearAdvancedFilters}
        isOrganizer={isOrganizer}
        facets={facets}
      />

      <div className="rounded-lg border">
        <Table className="min-w-[1584px] table-fixed [&_td]:px-4 [&_td]:py-3 [&_th]:px-4">
          <TableHeadCustom headLabel={HEAD_LABEL} onSort={handleSort} sortConfig={sortConfig} />

          <TableBodyWrapper loading={loading} colSpan={HEAD_LABEL.length} dataLength={sortedData?.length || 0}>
            {sortedData?.map((item) => (
              <LoyaltyHistoryTableRow key={item.id} item={item} onView={onView} />
            ))}
          </TableBodyWrapper>
        </Table>
      </div>

      <LoyaltyHistoryPagination currentPage={currentPage} totalPages={totalPages} shownCount={shownCount} onPageChange={onPageChange} />
    </Card>
  );
};

export default LoyaltyHistoryTable;
