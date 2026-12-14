'use client';

import { useTableSort } from '@/hooks/useTableSort';
import { useGetModuleHistoryQuery } from '@/store/Reducer/loyalty-transactions-api';
import { showSuccess } from '@/utils/toast';
import { useMemo, useState } from 'react';
import { describeActiveFilters, FilterValues, getDefaultFilterValues, matchesAdvancedFilters } from './advanced-filters';
import { matchesQuickFilters, matchesSearch, QuickFilter } from './components/filters/filters';
import SubscriptionHistoryTable from './components/table/subscription-history-table';
import { CARD_BRAND_CONFIG, STATUS_CONFIG, TYPE_CONFIG } from './config/config';
import { SubscriptionTransaction } from './types/types';

const CSV_HEADERS = ['Date', 'Company', 'Description', 'Type', 'Period start', 'Period end', 'Amount (EUR)', 'Card', 'Status', 'Invoice'];

const toCsvCell = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;

const downloadCsv = (rows: SubscriptionTransaction[], filters: string[] = []) => {
  const lines = rows.map((row) =>
    [
      row.date,
      row.company,
      row.description,
      TYPE_CONFIG[row.type].label,
      row.periodStart,
      row.periodEnd,
      row.amount.toFixed(2),
      `${CARD_BRAND_CONFIG[row.cardBrand]?.label ?? row.cardBrand} ${row.cardLast4}`,
      STATUS_CONFIG[row.status].label,
      row.invoice?.number || '',
    ]
      .map(toCsvCell)
      .join(','),
  );
  // Filters v5 §2.6: the export records the filters it was made with.
  const filterLine = toCsvCell(`Filters: ${filters.length ? filters.join('; ') : 'none'}`);
  // Byte-order mark so Excel reads the file as UTF-8 (č, ć, š, ž, đ, €).
  const blob = new Blob([`\uFEFF${[filterLine, CSV_HEADERS.map(toCsvCell).join(','), ...lines].join('\r\n')}\r\n`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'subscription-transactions.csv';
  link.click();
  URL.revokeObjectURL(url);
};

const PAGE_SIZE = 10;

interface SubscriptionHistoryViewProps {
  isOrganizer?: boolean;
}

const SubscriptionHistoryView = ({ isOrganizer = false }: SubscriptionHistoryViewProps) => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [quickFilters, setQuickFilters] = useState<QuickFilter[]>([]);
  const [advancedFilters, setAdvancedFilters] = useState<FilterValues>(getDefaultFilterValues);

  // Subscription payments are few per company: the page loads the whole scope and filters it here.
  const { data: response, isFetching, isError, refetch } = useGetModuleHistoryQuery({ isAdmin: !isOrganizer, module: 'subscriptions' });
  const transactions: SubscriptionTransaction[] = useMemo(() => response?.rows ?? [], [response?.rows]);
  const companyOptions: { value: string; label: string }[] = response?.facets?.company ?? [];

  const subtitle = isOrganizer
    ? `${transactions[0]?.company || 'Your company'} · every subscription transaction with its invoice`
    : 'All companies · superadmin sees every subscription';

  const filteredData = useMemo(
    () =>
      transactions
        .filter((transaction) => matchesSearch(transaction, search))
        .filter((transaction) => matchesQuickFilters(transaction, quickFilters))
        .filter((transaction) => matchesAdvancedFilters(transaction, advancedFilters)),
    [transactions, search, quickFilters, advancedFilters],
  );

  const { sortedData, sortConfig, handleSort } = useTableSort({ data: filteredData });

  const totalRecords = sortedData.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const data = sortedData.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const paidRows = sortedData.filter((transaction) => transaction.status === 'paid');
  const paidTotal = paidRows.reduce((sum, transaction) => sum + transaction.amount, 0);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleToggleQuickFilter = (value: QuickFilter) => {
    setQuickFilters((prev) => (prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]));
    setPage(1);
  };

  const handleApplyAdvancedFilters = (values: FilterValues) => {
    setAdvancedFilters(values);
    setPage(1);
  };

  const handleClearAdvancedFilters = () => {
    setAdvancedFilters(getDefaultFilterValues());
    setPage(1);
  };

  const handleExport = () => {
    downloadCsv(sortedData, [
      ...(search ? [`Search: ${search}`] : []),
      ...(quickFilters.length ? [`Presets: ${quickFilters.join(', ')}`] : []),
      ...describeActiveFilters(advancedFilters),
    ]);
    showSuccess(`Exported ${sortedData.length} subscription transactions to CSV`);
  };

  return (
    <div>
      <div className="mt-2">
        <h1 className="text-2xl font-bold">Subscription history</h1>
      </div>

      {isError && (
        <p role="alert" className="text-destructive mt-4 text-sm">
          Could not load the subscription payments.{' '}
          <button type="button" className="underline" onClick={() => refetch()}>
            Try again
          </button>
        </p>
      )}

      <SubscriptionHistoryTable
        data={data}
        sortConfig={sortConfig}
        onSort={handleSort}
        currentPage={currentPage}
        totalPages={totalPages}
        totalRecords={totalRecords}
        paidCount={paidRows.length}
        paidTotal={paidTotal}
        onPageChange={setPage}
        search={search}
        onSearchChange={handleSearchChange}
        quickFilters={quickFilters}
        onToggleQuickFilter={handleToggleQuickFilter}
        onExport={handleExport}
        advancedFilters={advancedFilters}
        onApplyAdvancedFilters={handleApplyAdvancedFilters}
        onClearAdvancedFilters={handleClearAdvancedFilters}
        subtitle={subtitle}
        isOrganizer={isOrganizer}
        companyOptions={companyOptions}
        loading={isFetching}
      />
    </div>
  );
};

export default SubscriptionHistoryView;
