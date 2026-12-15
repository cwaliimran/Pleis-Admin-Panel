'use client';

import { Button } from '@/components/ui/button';
import { useBoolean } from '@/hooks/useBoolean';
import { API_ROUTES } from '@/store/apiRoutes';
import { useGetModuleHistoryFacetsQuery, useGetModuleHistoryQuery } from '@/store/Reducer/loyalty-transactions-api';
import { RootState } from '@/store/store';
import { Download } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { buildModuleQuery, defaultFromInput, downloadModuleCsv, openFiscalDocument } from '../module-history-shared';
import ModuleTransactionModal from '../module-transaction-modal';
import { useModuleHistoryScope } from '../use-module-history-scope';
import { FilterValues, getDefaultFilterValues } from './advanced-filters';
import type { FilterFacets } from './advanced-filters/schema';
import OrderDetailModal from './components/modals/order-detail-modal';
import OrderingHistoryTable from './components/table/ordering-history-table';
import { Order, OrderDocument } from './types/types';

interface OrderingHistoryViewProps {
  isOrganizer?: boolean;
}

const PAGE_SIZE = 20;

const OrderingHistoryView = ({ isOrganizer = false }: OrderingHistoryViewProps) => {
  const { user } = useSelector((state: RootState) => state.userSlice);
  const [page, setPage] = useState(1);
  const [latestStateOnly, setLatestStateOnly] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Default: the last 30 days up to now (production opening of the prototype range).
  const [dateBasis, setDateBasis] = useState('order_created_at');
  const [fromDate, setFromDate] = useState(defaultFromInput);
  const [toDate, setToDate] = useState('');
  const [search, setSearch] = useState('');
  const [advancedFilters, setAdvancedFilters] = useState<FilterValues>(getDefaultFilterValues);
  const invalidRange = Boolean(fromDate && toDate && fromDate > toDate);

  // Header scope: company and organization (super admin) or organizations (organizer).
  const { companyId, ready, scopeReady, scopeParams, facetParams, scopeKey, syncHeaderOrganization } = useModuleHistoryScope({
    isOrganizer,
    filters: advancedFilters,
    setFilters: setAdvancedFilters,
    getDefaults: getDefaultFilterValues,
  });

  // A new scope starts on page 1.
  useEffect(() => setPage(1), [scopeKey]);

  const detailModal = useBoolean();

  const queryParams = useMemo(
    () => ({ ...buildModuleQuery({ dateBasis, fromDate, toDate, search, filters: advancedFilters, latestStateOnly }), ...scopeParams }),
    [dateBasis, fromDate, toDate, search, advancedFilters, latestStateOnly, scopeParams]
  );

  const { data, isFetching, isError, refetch } = useGetModuleHistoryQuery(
    { isAdmin: !isOrganizer, module: 'ordering', page, limit: PAGE_SIZE, ...queryParams },
    { skip: invalidRange || !ready }
  );

  // Filter-panel options of the header scope.
  const { data: facets } = useGetModuleHistoryFacetsQuery(
    { isAdmin: !isOrganizer, module: 'ordering', ...facetParams },
    { skip: !scopeReady }
  ) as { data?: FilterFacets };

  const rows: Order[] = data?.rows ?? [];
  const totalPages: number = data?.meta?.totalPages ?? 1;

  const handleLatestStateOnlyChange = (value: boolean) => {
    setLatestStateOnly(value);
    setPage(1);
  };

  const handleDateBasisChange = (value: string) => {
    setDateBasis(value);
    setPage(1);
  };

  const handleDateRangeChange = (from: string, to: string) => {
    setFromDate(from);
    setToDate(to);
    setPage(1);
  };

  const handleApplyAdvancedFilters = (values: FilterValues, query: string) => {
    setSearch(query);
    syncHeaderOrganization(values, facets?.organization);
    setAdvancedFilters(values);
    setPage(1);
  };

  const handleClearAdvancedFilters = () => {
    setSearch('');
    syncHeaderOrganization({});
    setAdvancedFilters(getDefaultFilterValues());
    setPage(1);
  };

  const handleView = (order: Order) => {
    setSelectedOrder(order);
    detailModal.onTrue();
  };

  const handleCloseDetail = () => {
    detailModal.onFalse();
    setSelectedOrder(null);
  };

  const handleExport = async () => {
    setIsExporting(true);
    await downloadModuleCsv(user?.token, API_ROUTES.MODULE_HISTORY_EXPORT(!isOrganizer, 'ordering'), queryParams, 'pleis-ordering');
    setIsExporting(false);
  };

  const handleOpenDocument = (document: OrderDocument, mode: 'view' | 'download') =>
    openFiscalDocument(user?.token, isOrganizer, document, mode);

  return (
    <div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Ordering</h1>

        <Button
          className="flex items-center gap-2 bg-blue-600 text-white hover:bg-blue-700"
          disabled={invalidRange || !data?.meta?.total || isExporting}
          onClick={handleExport}
        >
          <Download className="h-4 w-4" />
          {isExporting ? 'Exporting…' : 'Export to CSV'}
        </Button>
      </div>

      {isError && (
        <p role="alert" className="text-destructive mt-4 text-sm">
          Could not load the orders.{' '}
          <button type="button" className="underline" onClick={() => refetch()}>
            Try again
          </button>
        </p>
      )}

      <OrderingHistoryTable
        data={rows}
        loading={isFetching}
        currentPage={Math.min(page, totalPages)}
        totalPages={totalPages}
        shownCount={rows.length}
        latestStateOnly={latestStateOnly}
        onLatestStateOnlyChange={handleLatestStateOnlyChange}
        onPageChange={setPage}
        onView={handleView}
        dateBasis={dateBasis}
        onDateBasisChange={handleDateBasisChange}
        fromDate={fromDate}
        toDate={toDate}
        onDateRangeChange={handleDateRangeChange}
        search={search}
        advancedFilters={advancedFilters}
        onApplyAdvancedFilters={handleApplyAdvancedFilters}
        onClearAdvancedFilters={handleClearAdvancedFilters}
        scopeCompanyId={isOrganizer ? 'organizer' : companyId || undefined}
        facets={facets}
      />

      <ModuleTransactionModal
        open={detailModal.value}
        onClose={handleCloseDetail}
        orderId={selectedOrder?.orderId}
        isOrganizer={isOrganizer}
        fallback={<OrderDetailModal open={detailModal.value} onClose={handleCloseDetail} order={selectedOrder} onOpenDocument={handleOpenDocument} />}
      />
    </div>
  );
};

export default OrderingHistoryView;
