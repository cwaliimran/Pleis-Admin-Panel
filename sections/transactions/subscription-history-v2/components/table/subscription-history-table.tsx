'use client';

import TableHeadCustom, { SortConfig } from '@/components/table/table-head-custom';
import { Card } from '@/components/ui/card';
import { Table } from '@/components/ui/table';
import TableBodyWrapper from '@/components/ui/table-body-wrapper';
import { useBoolean } from '@/hooks/useBoolean';
import { FC } from 'react';
import HistoryFilterButton from '../../../history-filter-button';
import { countActiveFilters, FilterValues, SubscriptionFiltersPanel } from '../../advanced-filters';
import { SubscriptionTransaction } from '../../types/types';
import { QuickFilter } from '../filters/filters';
import SubscriptionHistoryFilters from '../filters/subscription-history-filters';
import SubscriptionHistoryPagination from '../pagination/subscription-history-pagination';
import SubscriptionHistoryTableRow from './subscription-history-table-row';

const HEAD_LABEL = [
  { id: 'date', label: 'Date', align: 'left', sortable: true, sortKey: 'date' },
  { id: 'company', label: 'Company', align: 'left', sortable: true, sortKey: 'company' },
  { id: 'description', label: 'Description', align: 'left', sortable: true, sortKey: 'description', className: 'min-w-80' },
  { id: 'type', label: 'Type', align: 'left', sortable: true, sortKey: 'type' },
  { id: 'period', label: 'Period', align: 'left', sortable: true, sortKey: 'periodStart' },
  { id: 'amount', label: 'Amount', align: 'left', sortable: true, sortKey: 'amount' },
  { id: 'card', label: 'Card', align: 'left', sortable: true, sortKey: 'cardBrand' },
  { id: 'status', label: 'Status', align: 'left', sortable: true, sortKey: 'status' },
  { id: 'invoice', label: 'Invoice', align: 'left' },
];

interface SubscriptionHistoryTableProps {
  data: SubscriptionTransaction[];
  loading?: boolean;
  sortConfig: SortConfig;
  onSort: (key: string) => void;
  currentPage: number;
  totalPages: number;
  totalRecords: number;
  paidCount: number;
  paidTotal: number;
  onPageChange: (page: number) => void;
  search: string;
  onSearchChange: (value: string) => void;
  quickFilters: QuickFilter[];
  onToggleQuickFilter: (value: QuickFilter) => void;
  onExport: () => void;
  advancedFilters: FilterValues;
  onApplyAdvancedFilters: (values: FilterValues) => void;
  onClearAdvancedFilters: () => void;
  subtitle: string;
  isOrganizer: boolean;
  companyOptions?: { value: string; label: string }[];
}

const SubscriptionHistoryTable: FC<SubscriptionHistoryTableProps> = ({
  data,
  loading,
  sortConfig,
  onSort,
  currentPage,
  totalPages,
  totalRecords,
  paidCount,
  paidTotal,
  onPageChange,
  search,
  onSearchChange,
  quickFilters,
  onToggleQuickFilter,
  onExport,
  advancedFilters,
  onApplyAdvancedFilters,
  onClearAdvancedFilters,
  subtitle,
  isOrganizer,
  companyOptions,
}) => {
  const advancedFiltersPanel = useBoolean(false);
  const headLabel = isOrganizer ? HEAD_LABEL.filter((column) => column.id !== 'company') : HEAD_LABEL;
  const activeAdvancedFilterCount = countActiveFilters(advancedFilters);

  return (
    <Card className="dark:bg-secondary my-5 gap-4 px-2 shadow-md md:px-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="ml-2 md:ml-0">
          <h3 className="text-xl font-semibold">Subscription transactions</h3>
          <p className="text-muted-foreground text-sm">{subtitle}</p>
        </div>

        <HistoryFilterButton activeCount={activeAdvancedFilterCount} onClick={advancedFiltersPanel.onTrue} />
      </div>

      <div className="border-b py-4">
        <SubscriptionHistoryFilters
          search={search}
          onSearchChange={onSearchChange}
          quickFilters={quickFilters}
          onToggleQuickFilter={onToggleQuickFilter}
          onExport={onExport}
        />
      </div>

      <SubscriptionFiltersPanel
        open={advancedFiltersPanel.value}
        onOpenChange={advancedFiltersPanel.setValue}
        values={advancedFilters}
        onApply={onApplyAdvancedFilters}
        onClear={onClearAdvancedFilters}
        isOrganizer={isOrganizer}
        companyOptions={companyOptions}
      />

      <div className="min-h-[45vh] rounded-lg border">
        <Table className="w-full rounded-md border">
          <TableHeadCustom headLabel={headLabel} onSort={onSort} sortConfig={sortConfig} />

          <TableBodyWrapper loading={loading} colSpan={headLabel.length} dataLength={data.length}>
            {data.map((item) => (
              <SubscriptionHistoryTableRow key={item.id} item={item} showCompany={!isOrganizer} />
            ))}
          </TableBodyWrapper>
        </Table>
      </div>

      <SubscriptionHistoryPagination
        currentPage={currentPage}
        totalPages={totalPages}
        shownCount={data.length}
        totalRecords={totalRecords}
        paidCount={paidCount}
        paidTotal={paidTotal}
        onPageChange={onPageChange}
      />
    </Card>
  );
};

export default SubscriptionHistoryTable;
