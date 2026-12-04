'use client';

import TableHeadCustom from '@/components/table/table-head-custom';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Table } from '@/components/ui/table';
import TableBodyWrapper from '@/components/ui/table-body-wrapper';
import { ToggleSwitch } from '@/components/ui/toggle-switch';
import { useBoolean } from '@/hooks/useBoolean';
import { useTableSort } from '@/hooks/useTableSort';
import { SlidersHorizontal } from 'lucide-react';
import { FC } from 'react';
import { countActiveFilters, FilterValues, OrderFiltersPanel } from '../../advanced-filters';
import { FILTER_COUNT_BADGE } from '../../config/theme';
import { Order } from '../../types/types';
import OrderingHistoryFilters from '../filters/ordering-history-filters';
import OrderingHistoryPagination from '../pagination/ordering-history-pagination';
import OrderingHistoryTableRow from './ordering-history-table-row';

const HEAD_LABEL = [
  { id: 'order', label: 'Order', align: 'left' },
  { id: 'venue', label: 'Venue / Location', align: 'left' },
  { id: 'round', label: 'Round', align: 'left' },
  { id: 'items', label: 'Items', align: 'left' },
  { id: 'timing', label: 'Timing', align: 'left' },
  { id: 'gross', label: 'Gross', align: 'left' },
  { id: 'fulfilment', label: 'Fulfilment', align: 'left' },
  { id: 'payment', label: 'Payment', align: 'left' },
  { id: 'changedBy', label: 'Changed by', align: 'left' },
  { id: 'settlement', label: 'Settlement', align: 'left' },
  { id: 'createdAt', label: 'Created', align: 'left', sortable: true, sortKey: 'createdAtIso' },
  { id: 'actions', label: '', align: 'center' },
];

interface OrderingHistoryTableProps {
  data: Order[];
  loading?: boolean;
  currentPage: number;
  totalPages: number;
  shownCount: number;
  latestStateOnly: boolean;
  onLatestStateOnlyChange: (value: boolean) => void;
  onPageChange: (page: number) => void;
  onView: (item: Order) => void;
  dateBasis: string;
  onDateBasisChange: (value: string) => void;
  fromDate: string;
  toDate: string;
  onDateRangeChange: (from: string, to: string) => void;
  search: string;
  advancedFilters: FilterValues;
  onApplyAdvancedFilters: (values: FilterValues, search: string) => void;
  onClearAdvancedFilters: () => void;
  scopeCompanyId?: string;
}

const OrderingHistoryTable: FC<OrderingHistoryTableProps> = ({
  data,
  loading,
  currentPage,
  totalPages,
  shownCount,
  latestStateOnly,
  onLatestStateOnlyChange,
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
  scopeCompanyId,
}) => {
  const { sortedData, sortConfig, handleSort } = useTableSort({ data });
  const advancedFiltersPanel = useBoolean(false);
  const activeAdvancedFilterCount = countActiveFilters(advancedFilters) + Number(Boolean(search.trim()));

  return (
    <Card className="dark:bg-secondary my-5 gap-4 px-2 shadow-md md:px-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h3 className="ml-2 text-xl font-semibold md:ml-0">Order states</h3>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <ToggleSwitch
              checked={latestStateOnly}
              onChange={onLatestStateOnlyChange}
              ariaLabel="Latest state only"
              className={latestStateOnly ? 'bg-blue-600' : ''}
            />
            <span className="text-sm font-medium">Latest state only</span>
          </div>

          <Badge
            onClick={advancedFiltersPanel.onTrue}
            className="text-md flex cursor-pointer items-center gap-2 rounded-3xl border border-gray-300 bg-white px-4 py-2 text-black hover:bg-gray-50 dark:border-gray-600 dark:bg-white dark:hover:bg-gray-100"
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span className="whitespace-nowrap">Filter</span>
            {activeAdvancedFilterCount > 0 && (
              <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${FILTER_COUNT_BADGE}`}>{activeAdvancedFilterCount}</span>
            )}
          </Badge>
        </div>
      </div>

      <div className="border-b py-4">
        <OrderingHistoryFilters
          dateBasis={dateBasis}
          onDateBasisChange={onDateBasisChange}
          fromDate={fromDate}
          toDate={toDate}
          onDateRangeChange={onDateRangeChange}
        />
      </div>

      <OrderFiltersPanel
        open={advancedFiltersPanel.value}
        onOpenChange={advancedFiltersPanel.setValue}
        values={advancedFilters}
        search={search}
        onApply={onApplyAdvancedFilters}
        onClear={onClearAdvancedFilters}
        scopeCompanyId={scopeCompanyId}
      />

      <div className="min-h-[45vh] rounded-lg border">
        <Table className="w-full rounded-md border">
          <TableHeadCustom headLabel={HEAD_LABEL} onSort={handleSort} sortConfig={sortConfig} />

          <TableBodyWrapper loading={loading} colSpan={HEAD_LABEL.length} dataLength={sortedData?.length || 0}>
            {sortedData?.map((item) => (
              <OrderingHistoryTableRow key={item.id} item={item} onView={onView} />
            ))}
          </TableBodyWrapper>
        </Table>
      </div>

      <OrderingHistoryPagination
        currentPage={currentPage}
        totalPages={totalPages}
        shownCount={shownCount}
        latestStateOnly={latestStateOnly}
        onPageChange={onPageChange}
      />
    </Card>
  );
};

export default OrderingHistoryTable;
