'use client';

import TableHeadCustom from '@/components/table/table-head-custom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table } from '@/components/ui/table';
import { FileArchive, Loader2 } from 'lucide-react';
import TableBodyWrapper from '@/components/ui/table-body-wrapper';
import { useBoolean } from '@/hooks/useBoolean';
import { useTableSort } from '@/hooks/useTableSort';
import { FC, useMemo } from 'react';
import HistoryFilterButton from '../../../history-filter-button';
import { countActiveFilters, FilterOption, FilterValues, TransactionFiltersPanel } from '../../advanced-filters';
import { capturedTimestamp } from '../../forms/format';
import { Transaction } from '../../types/types';
import TransactionHistoryFilters from '../filters/transaction-history-filters';
import TransactionHistoryPagination from '../pagination/transaction-history-pagination';
import TransactionHistoryTableRow from './transaction-history-table-row';

const HEAD_LABEL = [
  { id: 'select', label: '', align: 'center', className: 'w-10' },
  { id: 'user', label: 'Buyer', align: 'left', sortable: true, sortKey: 'user.name', className: 'min-w-44' },
  { id: 'organization', label: 'Organization', align: 'left', sortable: true, sortKey: 'organization', className: 'min-w-40' },
  { id: 'transactionId', label: 'Transaction ID', align: 'left', className: 'min-w-36' },
  { id: 'module', label: 'Module', align: 'left', className: 'min-w-40' },
  { id: 'description', label: 'Description', align: 'left', className: 'min-w-56' },
  { id: 'amount', label: 'Gross', align: 'left', className: 'min-w-32' },
  { id: 'fees', label: 'Pleis fees', align: 'left', className: 'min-w-54' },
  { id: 'organizerNet', label: 'Organizer net', align: 'left', className: 'min-w-32' },
  { id: 'pleisNet', label: 'Pleis net', align: 'left', className: 'min-w-32' },
  { id: 'payment', label: 'Payment method', align: 'left', className: 'min-w-40' },
  { id: 'settlement', label: 'Settlement', align: 'left', className: 'min-w-60' },
  { id: 'fiscalization', label: 'Fiscalization', align: 'left', className: 'min-w-48' },
  { id: 'documents', label: 'Documents', align: 'left', className: 'min-w-32' },
  { id: 'capturedAt', label: 'Captured', align: 'left', sortable: true, sortKey: 'capturedTimestamp', className: 'min-w-40' },
  { id: 'actions', label: '', align: 'center', className: 'min-w-24' },
];

/** The server zips at most 50 transactions per request. */
const MAX_ZIP_ROWS = 50;
const rowKey = (item: Transaction) => item.ledgerEntryId || item.id;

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
  /** Rows picked for the bulk document download (ledger entry ids). */
  selectedIds: string[];
  onSelectedIdsChange: (ids: string[]) => void;
  onDownloadZip: () => void;
  isZipping: boolean;
  onExclude: (item: Transaction) => void;
  onRefund: (item: Transaction) => void;
  onChargeback: (item: Transaction) => void;
  onMarkRefunded: (item: Transaction) => void;
  dateBasis: string;
  onDateBasisChange: (value: string) => void;
  fromDate: string;
  toDate: string;
  onDateRangeChange: (from: string, to: string) => void;
  advancedFilters: FilterValues;
  /** Organizations from the API facets (scope filter). */
  organizationOptions?: FilterOption[];
  onApplyAdvancedFilters: (values: FilterValues) => void;
  onClearAdvancedFilters: () => void;
  /** A filter / page query is running: show the loader instead of an empty table. */
  loading?: boolean;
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
  selectedIds,
  onSelectedIdsChange,
  onDownloadZip,
  isZipping,
  onExclude,
  onRefund,
  onChargeback,
  onMarkRefunded,
  dateBasis,
  onDateBasisChange,
  fromDate,
  toDate,
  onDateRangeChange,
  advancedFilters,
  organizationOptions,
  onApplyAdvancedFilters,
  onClearAdvancedFilters,
  loading = false,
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

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" disabled={!selectedIds.length || isZipping} onClick={onDownloadZip}>
            <FileArchive className="mr-1 h-4 w-4" />
            {isZipping ? 'Preparing ZIP…' : `Download documents (ZIP)${selectedIds.length ? ` · ${selectedIds.length}` : ''}`}
          </Button>
          <HistoryFilterButton activeCount={activeAdvancedFilterCount} onClick={advancedFiltersPanel.onTrue} />
        </div>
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
        organizationOptions={organizationOptions}
        onApply={onApplyAdvancedFilters}
        onClear={onClearAdvancedFilters}
      />

      <div className="min-h-[45vh] overflow-hidden rounded-lg border">
        <Table className="[&_td]:px-4 [&_td]:py-3 [&_th]:px-4">
          <TableHeadCustom headLabel={headLabel} onSort={handleSort} sortConfig={sortConfig} />

          <TableBodyWrapper colSpan={headLabel.length} dataLength={loading ? 1 : sortedData?.length || 0}>
            {loading ? (
              <tr>
                <td colSpan={headLabel.length} className="h-[40vh] border-b-0 text-center align-middle">
                  <div role="status" className="text-muted-foreground flex items-center justify-center gap-2 text-sm">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Loading transactions…
                  </div>
                </td>
              </tr>
            ) : (
              sortedData?.map((item) => (
                <TransactionHistoryTableRow
                  key={item.id}
                  item={item}
                  isOrganizer={isOrganizer}
                  onView={onView}
                  onDownloadDocuments={onDownloadDocuments}
                  selected={selectedIds.includes(rowKey(item))}
                  onToggleSelected={() => {
                    const key = rowKey(item);
                    onSelectedIdsChange(
                      selectedIds.includes(key) ? selectedIds.filter((id) => id !== key) : [...selectedIds, key].slice(0, MAX_ZIP_ROWS)
                    );
                  }}
                  onExclude={onExclude}
                  onRefund={onRefund}
                  onChargeback={onChargeback}
                  onMarkRefunded={onMarkRefunded}
                />
              ))
            )}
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
