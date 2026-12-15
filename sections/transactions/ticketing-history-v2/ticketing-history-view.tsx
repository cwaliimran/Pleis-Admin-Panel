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
import TicketDetailModal from './components/modals/ticket-detail-modal';
import TicketingHistoryTable from './components/table/ticketing-history-table';
import { Ticket, TicketDocument } from './types/types';

const PAGE_SIZE = 20;

const TicketingHistoryView = ({ isOrganizer = false }: { isOrganizer?: boolean }) => {
  const { user } = useSelector((state: RootState) => state.userSlice);
  const [page, setPage] = useState(1);
  const [latestStateOnly, setLatestStateOnly] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Default: the last 30 days up to now (To left open).
  const [dateBasis, setDateBasis] = useState('created_at');
  const [fromDate, setFromDate] = useState(defaultFromInput);
  const [toDate, setToDate] = useState('');
  const [search, setSearch] = useState('');
  const [advancedFilters, setAdvancedFilters] = useState<FilterValues>(getDefaultFilterValues);
  const invalidRange = Boolean(fromDate && toDate && fromDate > toDate);

  // Header scope: company and organization (super admin) or organizations (organizer).
  const { ready, scopeReady, scopeParams, facetParams, scopeKey, syncHeaderOrganization } = useModuleHistoryScope({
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

  const { data: response, isFetching, isError, refetch } = useGetModuleHistoryQuery(
    { isAdmin: !isOrganizer, module: 'ticketing', page, limit: PAGE_SIZE, ...queryParams },
    { skip: invalidRange || !ready }
  );

  // Filter-panel options of the header scope.
  const { data: facets } = useGetModuleHistoryFacetsQuery(
    { isAdmin: !isOrganizer, module: 'ticketing', ...facetParams },
    { skip: !scopeReady }
  ) as { data?: FilterFacets };

  const data: Ticket[] = response?.rows ?? [];
  const totalPages: number = response?.meta?.totalPages ?? 1;
  const currentPage = Math.min(page, totalPages);

  const handleExport = async () => {
    setIsExporting(true);
    await downloadModuleCsv(user?.token, API_ROUTES.MODULE_HISTORY_EXPORT(!isOrganizer, 'ticketing'), queryParams, 'pleis-ticketing');
    setIsExporting(false);
  };

  const handleOpenDocument = (document: TicketDocument, mode: 'view' | 'download') =>
    openFiscalDocument(user?.token, isOrganizer, document, mode);

  const handleLatestStateOnlyChange = (value: boolean) => {
    setLatestStateOnly(value);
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

  const handleView = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    detailModal.onTrue();
  };

  const handleCloseDetail = () => {
    detailModal.onFalse();
    setSelectedTicket(null);
  };

  return (
    <div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Ticketing</h1>

        <Button
          variant="default"
          className="flex items-center gap-2"
          disabled={invalidRange || !response?.meta?.total || isExporting}
          onClick={handleExport}
        >
          <Download className="h-4 w-4" />
          {isExporting ? 'Exporting…' : 'Export to CSV'}
        </Button>
      </div>

      {isError && (
        <p role="alert" className="text-destructive mt-4 text-sm">
          Could not load the tickets.{' '}
          <button type="button" className="underline" onClick={() => refetch()}>
            Try again
          </button>
        </p>
      )}

      <TicketingHistoryTable
        data={data}
        loading={isFetching}
        currentPage={currentPage}
        totalPages={totalPages}
        shownCount={data.length}
        latestStateOnly={latestStateOnly}
        onLatestStateOnlyChange={handleLatestStateOnlyChange}
        onPageChange={setPage}
        onView={handleView}
        dateBasis={dateBasis}
        onDateBasisChange={(value) => {
          setDateBasis(value);
          setPage(1);
        }}
        fromDate={fromDate}
        toDate={toDate}
        onDateRangeChange={handleDateRangeChange}
        search={search}
        advancedFilters={advancedFilters}
        onApplyAdvancedFilters={handleApplyAdvancedFilters}
        onClearAdvancedFilters={handleClearAdvancedFilters}
        isOrganizer={isOrganizer}
        facets={facets}
      />

      <ModuleTransactionModal
        open={detailModal.value}
        onClose={handleCloseDetail}
        orderId={selectedTicket?.orderId}
        isOrganizer={isOrganizer}
        fallback={<TicketDetailModal open={detailModal.value} onClose={handleCloseDetail} ticket={selectedTicket} onOpenDocument={handleOpenDocument} />}
      />
    </div>
  );
};

export default TicketingHistoryView;
