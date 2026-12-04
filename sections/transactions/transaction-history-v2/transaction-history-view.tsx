'use client';

import { Button } from '@/components/ui/button';
import { useBoolean } from '@/hooks/useBoolean';
import { showSuccess } from '@/utils/toast';
import { CreditCard, Download } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { FilterValues, getDefaultFilterValues, matchesAdvancedFilters } from './advanced-filters';
import ExcludeTransactionModal from './components/modals/exclude-transaction-modal';
import TransactionDetailModal from './components/modals/transaction-detail-modal';
import TransactionStatCard from './components/stats/transaction-stat-card';
import TransactionHistoryTable from './components/table/transaction-history-table';
import { ALL_MOCK_TRANSACTIONS, MOCK_ORGANIZER_NAME, MOCK_PAGE_SIZE } from './data/mock-data';
import { matchesDateRange } from './components/filters/filters';
import { formatEuro, getPleisFees } from './forms/format';
import { Transaction, TransactionDocument, TransactionStat } from './types/types';

interface TransactionHistoryViewProps {
  payoutsBatchesHref?: string;
  /** Organizer visibility (#8): own company only, no superadmin figures or actions. */
  isOrganizer?: boolean;
}

const csvCell = (value: string | number | null | undefined) => {
  const text = String(value ?? '');
  const safeText = typeof value === 'string' && /^[\s]*[=+@-]/.test(text) ? `'${text}` : text;
  return `"${safeText.replaceAll('"', '""')}"`;
};

const downloadFile = (content: Blob, filename: string) => {
  const url = URL.createObjectURL(content);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
};

const TransactionHistoryView = ({ payoutsBatchesHref = '/super-admin/payouts-batches', isOrganizer = false }: TransactionHistoryViewProps) => {
  const [page, setPage] = useState(1);
  const [transactions, setTransactions] = useState(ALL_MOCK_TRANSACTIONS);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [showDocuments, setShowDocuments] = useState(false);
  const [transactionToExclude, setTransactionToExclude] = useState<Transaction | null>(null);

  const [dateBasis, setDateBasis] = useState('captured_at');
  const [[fromDate, toDate], setDateRange] = useState(['2026-04-01T00:00', '2026-09-01T00:00']);
  const invalidRange = Boolean(fromDate && toDate && fromDate > toDate);
  const [advancedFilters, setAdvancedFilters] = useState<FilterValues>(getDefaultFilterValues);

  const detailModal = useBoolean();
  const excludeModal = useBoolean();

  const filteredTransactions = useMemo(
    () =>
      transactions
        .filter((item) => !isOrganizer || item.organization === MOCK_ORGANIZER_NAME)
        .filter((item) => matchesDateRange(item, dateBasis, fromDate, toDate))
        .filter((item) => matchesAdvancedFilters(item, advancedFilters)),
    [transactions, isOrganizer, dateBasis, fromDate, toDate, advancedFilters]
  );

  const totalRecords = filteredTransactions.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / MOCK_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const rows = filteredTransactions.slice((currentPage - 1) * MOCK_PAGE_SIZE, currentPage * MOCK_PAGE_SIZE);

  const totals = filteredTransactions.reduce(
    (total, item) => ({
      gross: total.gross + Math.round(item.amount * 100),
      organizerNet: total.organizerNet + Math.round((item.organizerNet ?? 0) * 100),
      pleisGross: total.pleisGross + Math.round((getPleisFees(item.detail.moneySplit) ?? 0) * 100),
    }),
    { gross: 0, organizerNet: 0, pleisGross: 0 }
  );
  const statCards: TransactionStat[] = [
    { key: 'count', title: 'Total transactions', value: totalRecords.toLocaleString() },
    { key: 'gross', title: 'Total amount', value: formatEuro(totals.gross / 100) },
    { key: 'organizerNet', title: 'Organizer net', value: formatEuro(totals.organizerNet / 100) },
    ...(!isOrganizer ? [{ key: 'pleisGross', title: 'Pleis gross', value: formatEuro(totals.pleisGross / 100) }] : []),
  ];

  const resetPage = () => setPage(1);

  const handleExport = () => {
    const headings = [
      'Transaction ID',
      'Buyer',
      'Organization',
      'Module',
      'Status',
      'Description',
      'Gross',
      'Organizer net',
      ...(!isOrganizer ? ['Pleis fees', 'Pleis net'] : []),
      'Payment method',
      'Settlement',
      'Fiscalization',
      'Captured',
    ];
    const records = filteredTransactions.map((item) => [
      item.transactionId,
      item.user?.name ?? 'Guest',
      item.organization,
      item.category,
      item.status,
      item.description ?? item.subtype,
      item.amount,
      item.organizerNet,
      ...(!isOrganizer ? [getPleisFees(item.detail.moneySplit), item.pleisNet] : []),
      item.paymentMethod,
      item.settlementStatus,
      item.fiscalizationStatus,
      item.capturedAt,
    ]);
    const csv = [headings, ...records].map((record) => record.map(csvCell).join(',')).join('\r\n');
    downloadFile(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'pleis-transactions-demo.csv');
  };

  const handleOpenDocument = (document: TransactionDocument, mode: 'view' | 'download') => {
    const content = ['Sample transaction document', document.label, document.number].filter(Boolean).join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    if (mode === 'download') {
      downloadFile(blob, `${document.number || document.label}.txt`);
      return;
    }
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener,noreferrer');
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  const handleView = (item: Transaction) => {
    setShowDocuments(false);
    setSelectedTransaction(item);
    detailModal.onTrue();
  };

  const handleCloseDetail = () => {
    detailModal.onFalse();
    setSelectedTransaction(null);
  };

  const handleDownloadDocuments = (item: Transaction) => {
    const documents = item.detail.fiscalization.documents;
    if (documents.length === 1) {
      void handleOpenDocument(documents[0], 'download');
    } else if (documents.length > 1) {
      setShowDocuments(true);
      setSelectedTransaction(item);
      detailModal.onTrue();
    }
  };

  const handleRequestExclude = (item: Transaction) => {
    setTransactionToExclude(item);
    excludeModal.onTrue();
  };

  const handleCloseExclude = () => {
    excludeModal.onFalse();
    setTransactionToExclude(null);
  };

  const handleConfirmExclude = (item: Transaction, reason: string) => {
    const excludedAt = new Date().toISOString();
    setTransactions((previous) =>
      previous.map((transaction) =>
        transaction.id === item.id
          ? {
              ...transaction,
              dates: { ...transaction.dates, excluded_at: excludedAt, updated_at: excludedAt },
              settlementStatus: 'EXCLUDED',
              settlementNote: reason,
              detail: {
                ...transaction.detail,
                settlement: { ...transaction.detail.settlement, status: 'EXCLUDED', eligibility: reason },
              },
            }
          : transaction
      )
    );
    showSuccess(`Transaction ${item.transactionId} excluded from the demo payout`);
    handleCloseExclude();
  };

  return (
    <div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">All transactions</h1>

        <div className="flex flex-wrap items-center gap-3">
          {!isOrganizer && (
            <Button variant="outline" asChild>
              <Link href={payoutsBatchesHref}>
                <CreditCard className="h-4 w-4" />
                Payouts & billing
              </Link>
            </Button>
          )}

          <Button
            variant="default"
            className="bg-primary flex items-center gap-2 text-white"
            disabled={invalidRange || !totalRecords}
            onClick={handleExport}
          >
            <Download className="h-4 w-4" />
            Export to CSV
          </Button>
        </div>
      </div>

      <div className={`mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 ${isOrganizer ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}>
        {statCards.map((stat) => (
          <TransactionStatCard key={stat.key} stat={stat} />
        ))}
      </div>

      <TransactionHistoryTable
        data={rows}
        isOrganizer={isOrganizer}
        currentPage={currentPage}
        totalPages={totalPages}
        totalRecords={totalRecords}
        shownCount={rows.length}
        onPageChange={setPage}
        onView={handleView}
        onDownloadDocuments={handleDownloadDocuments}
        onExclude={handleRequestExclude}
        dateBasis={dateBasis}
        onDateBasisChange={(value: string) => {
          setDateBasis(value);
          resetPage();
        }}
        fromDate={fromDate}
        toDate={toDate}
        onDateRangeChange={(from, to) => {
          setDateRange([from, to]);
          resetPage();
        }}
        advancedFilters={advancedFilters}
        onApplyAdvancedFilters={(values: FilterValues) => {
          setAdvancedFilters(values);
          resetPage();
        }}
        onClearAdvancedFilters={() => {
          setAdvancedFilters(getDefaultFilterValues());
          resetPage();
        }}
      />

      <TransactionDetailModal
        open={detailModal.value}
        onClose={handleCloseDetail}
        transaction={selectedTransaction}
        isOrganizer={isOrganizer}
        showDocuments={showDocuments}
        onOpenDocument={handleOpenDocument}
      />

      {!isOrganizer && (
        <ExcludeTransactionModal
          open={excludeModal.value}
          transaction={transactionToExclude}
          onClose={handleCloseExclude}
          onConfirm={handleConfirmExclude}
        />
      )}
    </div>
  );
};

export default TransactionHistoryView;
