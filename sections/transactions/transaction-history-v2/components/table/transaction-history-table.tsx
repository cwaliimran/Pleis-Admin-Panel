'use client';

import TableHeadCustom from '@/components/table/table-head-custom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Table } from '@/components/ui/table';
import TableBodyWrapper from '@/components/ui/table-body-wrapper';
import { useBoolean } from '@/hooks/useBoolean';
import { useTableSort } from '@/hooks/useTableSort';
import { SlidersHorizontal } from 'lucide-react';
import { FC, useMemo } from 'react';
import { countActiveFilters, FilterValues, TransactionFiltersPanel } from '../../advanced-filters';
import { capturedTimestamp } from '../../forms/format';
import { FILTER_COUNT_BADGE } from '../../config/theme';
import { Transaction } from '../../types/types';
import TransactionHistoryFilters from '../filters/transaction-history-filters';
import TransactionHistoryPagination from '../pagination/transaction-history-pagination';
import TransactionHistoryTableRow from './transaction-history-table-row';

const HEAD_LABEL = [
  { id: 'user', label: 'Buyer', align: 'left', sortable: true, sortKey: 'user.name', className: 'min-w-44' },
  { id: 'organization', label: 'Organization', align: 'left', sortable: true, sortKey: 'organization', className: 'min-w-40' },
  { id: 'transactionId', label: 'Transaction ID', align: 'left', className: 'min-w-36' },
  { id: 'module', label: 'Module', align: 'left', className: 'min-w-40' },
  { id: 'description', label: 'Description', align: 'left', className: 'min-w-56' },
  { id: 'amount', label: 'Gross', align: 'left', className: 'min-w-32' },
  { id: 'fees', label: 'Pleis fees', align: 'left', className: 'min-w-44' },
  { id: 'organizerNet', label: 'Organizer net', align: 'left', className: 'min-w-32' },
  { id: 'pleisNet', label: 'Pleis net', align: 'left', className: 'min-w-32' },
  { id: 'payment', label: 'Payment method', align: 'left', className: 'min-w-40' },
  { id: 'settlement', label: 'Settlement', align: 'left', className: 'min-w-60' },
  { id: 'fiscalization', label: 'Fiscalization', align: 'left', className: 'min-w-48' },
  { id: 'documents', label: 'Documents', align: 'left', className: 'min-w-32' },
  { id: 'capturedAt', label: 'Captured', align: 'left', sortable: true, sortKey: 'capturedTimestamp', className: 'min-w-40' },
  { id: 'actions', label: '', align: 'center', className: 'min-w-24' },
];

interface TransactionHistoryTableProps {
  data: Transaction[];
  /** #8: organizer view — no Pleis net column, no payout actions. */
  isOrganizer?: boolean;
  currentPage: number;
  totalPages: number;
  totalRecords: number;
  shownCount: number;
  onPageChange: (page: number) => void;
  onView: (item: Transaction) => void;
  onDownloadDocuments: (item: Transaction) => void;
  onExclude: (item: Transaction) => void;
  dateBasis: string;
  onDateBasisChange: (value: string) => void;
  fromDate: string;
  toDate: string;
  onDateRangeChange: (from: string, to: string) => void;
  advancedFilters: FilterValues;
  onApplyAdvancedFilters: (values: FilterValues) => void;
  onClearAdvancedFilters: () => void;
}

const TransactionHistoryTable: FC<TransactionHistoryTableProps> = ({
  data,
  isOrganizer = false,
  currentPage,
  totalPages,
  totalRecords,
  shownCount,
  onPageChange,
  onView,
  onDownloadDocuments,
  onExclude,
  dateBasis,
  onDateBasisChange,
  fromDate,
  toDate,
  onDateRangeChange,
  advancedFilters,
  onApplyAdvancedFilters,
  onClearAdvancedFilters,
}) => {
  const headLabel = isOrganizer
    ? HEAD_LABEL.filter((column) => column.id !== 'pleisNet').map((column) => (column.id === 'fees' ? { ...column, label: 'Commission' } : column))
    : HEAD_LABEL;
  const sortableRows = useMemo(() => data.map((item) => ({ ...item, capturedTimestamp: capturedTimestamp(item.capturedAt) })), [data]);
  const { sortedData, sortConfig, handleSort } = useTableSort({ data: sortableRows });
  const advancedFiltersPanel = useBoolean(false);
  const activeAdvancedFilterCount = countActiveFilters(advancedFilters);

  return (
    <Card className="dark:bg-secondary my-5 min-w-0 gap-4 px-2 shadow-md md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xl font-semibold">All transactions</h3>

        <Button type="button" variant="outline" onClick={advancedFiltersPanel.onTrue} className="gap-2 rounded-full">
          <SlidersHorizontal className="h-4 w-4" />
          <span className="whitespace-nowrap">Filter</span>
          {activeAdvancedFilterCount > 0 && (
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${FILTER_COUNT_BADGE}`}>{activeAdvancedFilterCount}</span>
          )}
        </Button>
      </div>

      <div className="border-b py-4">
        <TransactionHistoryFilters
          dateBasis={dateBasis}
          onDateBasisChange={onDateBasisChange}
          fromDate={fromDate}
          toDate={toDate}
          onDateRangeChange={onDateRangeChange}
        />
      </div>

      <TransactionFiltersPanel
        open={advancedFiltersPanel.value}
        onOpenChange={advancedFiltersPanel.setValue}
        values={advancedFilters}
        isOrganizer={isOrganizer}
        onApply={onApplyAdvancedFilters}
        onClear={onClearAdvancedFilters}
      />

      <div className="min-h-[45vh] overflow-hidden rounded-lg border">
        <Table className="[&_td]:px-4 [&_td]:py-3 [&_th]:px-4">
          <TableHeadCustom headLabel={headLabel} onSort={handleSort} sortConfig={sortConfig} />

          <TableBodyWrapper colSpan={headLabel.length} dataLength={sortedData?.length || 0}>
            {sortedData?.map((item) => (
              <TransactionHistoryTableRow
                key={item.id}
                item={item}
                isOrganizer={isOrganizer}
                onView={onView}
                onDownloadDocuments={onDownloadDocuments}
                onExclude={onExclude}
              />
            ))}
          </TableBodyWrapper>
        </Table>
      </div>

      <TransactionHistoryPagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalRecords={totalRecords}
        shownCount={shownCount}
        onPageChange={onPageChange}
      />
    </Card>
  );
};

export default TransactionHistoryTable;
