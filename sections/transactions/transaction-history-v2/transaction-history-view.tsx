'use client';

import { CompanySelectionStorage } from '@/app/common/header/company-selection-storage';
import { Button } from '@/components/ui/button';
import { CurrentUrl } from '@/constant/constant';
import { useBoolean } from '@/hooks/useBoolean';
import { useCompanySelectionState } from '@/hooks/useCompanySelectionState';
import { API_ROUTES } from '@/store/apiRoutes';
import {
  useExcludeLedgerEntryMutation,
  useGetTransactionLedgerEntryQuery,
  useGetTransactionLedgerQuery,
} from '@/store/Reducer/loyalty-transactions-api';
import { useGetOrganizationByCompanyQuery } from '@/store/Reducer/organization';
import { RootState } from '@/store/store';
import { showError, showSuccess } from '@/utils/toast';
import { CreditCard, Download } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { FilterValues, getDefaultFilterValues } from './advanced-filters';
import ExcludeTransactionModal from './components/modals/exclude-transaction-modal';
import RefundTransactionModal from './components/modals/refund-transaction-modal';
import ChargebackTransactionModal from './components/modals/chargeback-transaction-modal';
import MarkOffAppRefundedModal from './components/modals/mark-offapp-refunded-modal';
import TransactionDetailModal from './components/modals/transaction-detail-modal';
import DocumentReconciliationPanel from './components/stats/document-reconciliation-panel';
import TransactionStatCard from './components/stats/transaction-stat-card';
import TransactionHistoryTable from './components/table/transaction-history-table';
import { formatEuro } from './forms/format';
import { buildLedgerQuery, fromLedgerRow } from './forms/fromLedger';
import { Transaction, TransactionDocument, TransactionFacets, TransactionStat } from './types/types';

interface TransactionHistoryViewProps {
  payoutsBatchesHref?: string;
  /** Organizer visibility (#8): own company only, no superadmin figures or actions. */
  isOrganizer?: boolean;
}

const PAGE_SIZE = 25;

/** datetime-local value for a Date, in the browser's time zone. */
const toLocalInput = (date: Date) => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};
const defaultFrom = () => {
  const d = new Date();
  d.setDate(d.getDate() - 29);
  d.setHours(0, 0, 0, 0);
  return toLocalInput(d);
};

const TransactionHistoryView = ({ payoutsBatchesHref = '/super-admin/payouts-batches', isOrganizer = false }: TransactionHistoryViewProps) => {
  const { user } = useSelector((state: RootState) => state.userSlice);
  const [page, setPage] = useState(1);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [showDocuments, setShowDocuments] = useState(false);
  const [transactionToExclude, setTransactionToExclude] = useState<Transaction | null>(null);
  const [transactionToRefund, setTransactionToRefund] = useState<Transaction | null>(null);
  const [transactionToChargeback, setTransactionToChargeback] = useState<Transaction | null>(null);
  const [transactionToMarkRefunded, setTransactionToMarkRefunded] = useState<Transaction | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Default: the last 30 days up to now (#3 period with time; To left open).
  const [dateBasis, setDateBasis] = useState('captured_at');
  const [[fromDate, toDate], setDateRange] = useState<[string, string]>(() => [defaultFrom(), '']);
  const invalidRange = Boolean(fromDate && toDate && fromDate > toDate);
  const [advancedFilters, setAdvancedFilters] = useState<FilterValues>(getDefaultFilterValues);
  const [facets, setFacets] = useState<TransactionFacets | null>(null);

  // Scope from the header: super admin picks a company and optionally one of its
  // organizations; organizer / manager optionally narrows to some organizations.
  const { companyId, organizationId, organizerOrganizationIds, isLoading: isSelectionLoading } = useCompanySelectionState();
  const organizerOrganizationsKey = organizerOrganizationIds.join(',');
  const { data: companyOrganizations } = useGetOrganizationByCompanyQuery(
    { companyOrganizer: companyId || undefined },
    { skip: isOrganizer || !companyId }
  );

  // The header organization and the Organization filter are one state.
  const scopedFilters = useMemo<FilterValues>(
    () => (isOrganizer ? advancedFilters : { ...advancedFilters, organization: organizationId || 'any' }),
    [advancedFilters, isOrganizer, organizationId]
  );

  const detailModal = useBoolean();
  const excludeModal = useBoolean();
  const [excludeLedgerEntry] = useExcludeLedgerEntryMutation();

  const queryParams = useMemo(() => {
    const params = buildLedgerQuery(scopedFilters, dateBasis, fromDate, toDate);
    if (!isOrganizer && companyId) params.companyOrganizer = companyId;
    if (isOrganizer && organizerOrganizationsKey) params.organizations = organizerOrganizationsKey;
    return params;
  }, [scopedFilters, dateBasis, fromDate, toDate, isOrganizer, companyId, organizerOrganizationsKey]);

  const { data, isFetching, isError, refetch } = useGetTransactionLedgerQuery(
    { isAdmin: !isOrganizer, page, limit: PAGE_SIZE, ...queryParams },
    { skip: invalidRange || isSelectionLoading || (!isOrganizer && !companyId) }
  );

  // A new scope starts on page 1 with nothing selected for the ZIP download.
  useEffect(() => {
    setPage(1);
    setSelectedIds([]);
  }, [companyId, organizationId, organizerOrganizationsKey]);

  // Scope options arrive with page 1; keep them while paging.
  useEffect(() => {
    if (data?.facets) setFacets(data.facets);
  }, [data?.facets]);

  const rows: Transaction[] = useMemo(() => (data?.rows ?? []).map(fromLedgerRow), [data?.rows]);
  const totalRecords: number = data?.meta?.total ?? 0;
  const totalPages: number = data?.meta?.totalPages ?? 1;
  const stats = data?.stats ?? {};

  const statCards: TransactionStat[] = [
    { key: 'count', title: 'Total transactions', value: Number(stats.count ?? 0).toLocaleString() },
    // Sum of the positive amount of each row + tips; refunds do not reduce it (Q&A-5 #15).
    { key: 'gross', title: 'Total amount', value: formatEuro(stats.totalAmount ?? stats.gross ?? 0) },
    { key: 'organizerNet', title: 'Organizer net', value: formatEuro(stats.organizerNet ?? 0) },
    ...(!isOrganizer ? [{ key: 'pleisGross', title: 'Pleis gross', value: formatEuro(stats.pleisGross ?? 0) }] : []),
  ];

  const organizationOptions = useMemo(() => {
    if (!isOrganizer) {
      return ((companyOrganizations?.data as { _id: string; basicInfo?: { name?: string } }[] | undefined) ?? []).map((organization) => ({
        value: organization._id,
        label: organization.basicInfo?.name || 'Unknown Organization',
      }));
    }
    return (facets?.organizations ?? []).map(({ value, label }) => ({ value, label }));
  }, [companyOrganizations, facets, isOrganizer]);

  const setHeaderOrganization = (nextOrganizationId: string | null) => {
    if (isOrganizer || nextOrganizationId === organizationId) return;
    const option = organizationOptions.find(({ value }) => value === nextOrganizationId);
    CompanySelectionStorage.setSelectedOrganization(
      nextOrganizationId && companyId ? { value: nextOrganizationId, label: option?.label || 'Unknown Organization', companyId } : null
    );
  };

  const resetPage = () => setPage(1);

  const authedFetch = useCallback(
    (path: string, init: RequestInit = {}) => {
      const base = (CurrentUrl || '').replace(/\/+$/, '');
      return fetch(`${base}/${path.replace(/^\/+/, '')}`, {
        ...init,
        headers: { ...(init.headers || {}), Authorization: `Bearer ${user?.token}` },
      });
    },
    [user?.token]
  );

  // Bulk download of the documents of the selected rows as a ZIP (P14 #6).
  const [isZipping, setIsZipping] = useState(false);
  const handleDownloadZip = async () => {
    if (!selectedIds.length) return;
    try {
      setIsZipping(true);
      const response = await authedFetch(`${isOrganizer ? 'organizer' : 'admin'}/fiscal-documents/zip`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entryIds: selectedIds, filters: queryParams }),
      });
      if (!response.ok) throw new Error('zip_failed');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `pleis-documents-${new Date().toISOString().slice(0, 10)}.zip`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => window.URL.revokeObjectURL(url), 60_000);
      showSuccess(`Documents of ${selectedIds.length} transaction${selectedIds.length === 1 ? '' : 's'} downloaded`);
    } catch {
      showError('Could not download the documents');
    } finally {
      setIsZipping(false);
    }
  };

  const handleExport = async () => {
    try {
      setIsExporting(true);
      // The CSV states the period as picked here, in this browser's time zone.
      const params = new URLSearchParams({
        ...(queryParams as Record<string, string>),
        tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
      const response = await authedFetch(`${API_ROUTES.TRANSACTION_LEDGER_EXPORT(!isOrganizer)}?${params.toString()}`);
      if (!response.ok) throw new Error('export_failed');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      // Named after the selected period, e.g. pleis-transactions_2026-11-01_0000_to_2026-12-02_0000.csv
      const part = (value: string) => value.replace('T', '_').replace(':', '');
      link.download = `pleis-transactions_${fromDate ? part(fromDate) : 'start'}_to_${part(toDate || toLocalInput(new Date()))}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => window.URL.revokeObjectURL(url), 60_000);
      showSuccess('CSV exported');
    } catch {
      showError('Could not export the transactions');
    } finally {
      setIsExporting(false);
    }
  };

  // View / Download a payment confirmation or invoice PDF. The document
  // endpoints need the Bearer token, so the PDF is fetched and opened as a blob.
  const handleOpenDocument = async (document: TransactionDocument, mode: 'view' | 'download') => {
    const prefix = isOrganizer ? 'organizer' : 'admin';
    const path = document.id
      ? `${prefix}/fiscal-documents/invoices/${encodeURIComponent(document.id)}`
      : document.number
        ? `${prefix}/fiscal-documents/confirmations/${encodeURIComponent(document.number)}?format=download`
        : null;
    if (!path) {
      showError(`${document.label} is not available yet`);
      return;
    }
    // Opened before the await so the browser does not block it as a pop-up.
    const tab = mode === 'view' ? window.open('', '_blank') : null;
    try {
      const response = await authedFetch(path);
      const type = response.headers.get('content-type') || '';
      if (!response.ok || !type.includes('pdf')) throw new Error('not_pdf');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
      if (tab) {
        tab.location.href = url;
      } else {
        const link = window.document.createElement('a');
        link.href = url;
        link.download = `${document.number || document.label}.pdf`;
        window.document.body.appendChild(link);
        link.click();
        link.remove();
      }
      setTimeout(() => window.URL.revokeObjectURL(url), 60_000);
    } catch {
      tab?.close();
      showError(`Could not open ${document.label}`);
    }
  };

  // The dialog follows the list: after a refund / exclusion the refetched row replaces the clicked copy.
  const liveSelectedTransaction = useMemo(
    () => (selectedTransaction ? (rows.find((row) => row.id === selectedTransaction.id) ?? selectedTransaction) : null),
    [rows, selectedTransaction]
  );

  // The list row carries only the stored split. The full transaction (GET /transaction-ledger/:id,
  // as on the module pages) adds the reservation commission and final split, linked rows and
  // refunds; the row is shown until it arrives.
  const detailId = detailModal.value && liveSelectedTransaction ? liveSelectedTransaction.ledgerEntryId || liveSelectedTransaction.id : '';
  const { currentData: fullEntry } = useGetTransactionLedgerEntryQuery({ isAdmin: !isOrganizer, id: detailId }, { skip: !detailId });
  const detailTransaction = useMemo(() => {
    if (!liveSelectedTransaction) return null;
    if (!fullEntry) return liveSelectedTransaction;
    const full = fromLedgerRow(fullEntry as Transaction);
    return { ...liveSelectedTransaction, detail: { ...liveSelectedTransaction.detail, ...full.detail } };
  }, [liveSelectedTransaction, fullEntry]);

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

  const handleRequestRefund = (item: Transaction) => setTransactionToRefund(item);

  const handleRequestExclude = (item: Transaction) => {
    setTransactionToExclude(item);
    excludeModal.onTrue();
  };

  const handleCloseExclude = () => {
    excludeModal.onFalse();
    setTransactionToExclude(null);
  };

  const handleConfirmExclude = async (item: Transaction, reason: string) => {
    try {
      await excludeLedgerEntry({ entryId: item.ledgerEntryId || item.id, reason }).unwrap();
      showSuccess(`Transaction ${item.transactionId} excluded from payout · ${reason}`);
      handleCloseExclude();
      refetch();
    } catch (error: unknown) {
      showError((error as { data?: { message?: string } })?.data?.message || 'Could not exclude the transaction');
    }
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
            disabled={invalidRange || !totalRecords || isExporting}
            onClick={handleExport}
          >
            <Download className="h-4 w-4" />
            {isExporting ? 'Exporting…' : 'Export to CSV'}
          </Button>
        </div>
      </div>

      <div className={`mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 ${isOrganizer ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}>
        {statCards.map((stat) => (
          <TransactionStatCard key={stat.key} stat={stat} />
        ))}
      </div>

      {!isOrganizer && <DocumentReconciliationPanel apiFetch={authedFetch} />}

      {isError && (
        <p role="alert" className="text-destructive mt-4 text-sm">
          Could not load the transactions.{' '}
          <button type="button" className="underline" onClick={() => refetch()}>
            Try again
          </button>
        </p>
      )}

      <TransactionHistoryTable
        loading={isFetching}
        data={rows}
        isOrganizer={isOrganizer}
        currentPage={Math.min(page, totalPages)}
        totalPages={totalPages}
        totalRecords={totalRecords}
        shownCount={rows.length}
        onPageChange={setPage}
        onView={handleView}
        onDownloadDocuments={handleDownloadDocuments}
        selectedIds={selectedIds}
        onSelectedIdsChange={setSelectedIds}
        onDownloadZip={handleDownloadZip}
        isZipping={isZipping}
        onExclude={handleRequestExclude}
        onRefund={handleRequestRefund}
        onChargeback={setTransactionToChargeback}
        onMarkRefunded={setTransactionToMarkRefunded}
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
        advancedFilters={scopedFilters}
        organizationOptions={organizationOptions}
        onApplyAdvancedFilters={(values: FilterValues) => {
          const picked = values.organization;
          setHeaderOrganization(typeof picked === 'string' && picked && picked !== 'any' ? picked : null);
          setAdvancedFilters(values);
          resetPage();
        }}
        onClearAdvancedFilters={() => {
          setHeaderOrganization(null);
          setAdvancedFilters(getDefaultFilterValues());
          resetPage();
        }}
      />

      <TransactionDetailModal
        open={detailModal.value}
        onClose={handleCloseDetail}
        transaction={detailTransaction}
        isOrganizer={isOrganizer}
        showDocuments={showDocuments}
        onOpenDocument={handleOpenDocument}
        apiFetch={authedFetch}
      />

      {!isOrganizer && (
        <ExcludeTransactionModal
          open={excludeModal.value}
          transaction={transactionToExclude}
          onClose={handleCloseExclude}
          onConfirm={handleConfirmExclude}
        />
      )}
      <RefundTransactionModal
        open={Boolean(transactionToRefund)}
        transaction={transactionToRefund}
        isOrganizer={isOrganizer}
        onClose={() => setTransactionToRefund(null)}
        onDone={() => refetch()}
      />
      {!isOrganizer && (
        <ChargebackTransactionModal
          open={Boolean(transactionToChargeback)}
          transaction={transactionToChargeback}
          onClose={() => setTransactionToChargeback(null)}
          onDone={() => refetch()}
        />
      )}
      <MarkOffAppRefundedModal
        open={Boolean(transactionToMarkRefunded)}
        transaction={transactionToMarkRefunded}
        isAdmin={!isOrganizer}
        onClose={() => setTransactionToMarkRefunded(null)}
        onDone={() => refetch()}
      />
      {isFetching && <span className="sr-only">Loading transactions</span>}
    </div>
  );
};

export default TransactionHistoryView;
