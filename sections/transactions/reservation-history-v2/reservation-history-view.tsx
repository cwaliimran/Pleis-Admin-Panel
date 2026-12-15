'use client';

import { Button } from '@/components/ui/button';
import { useBoolean } from '@/hooks/useBoolean';
import { API_ROUTES } from '@/store/apiRoutes';
import { useGetModuleHistoryFacetsQuery, useGetModuleHistoryQuery } from '@/store/Reducer/loyalty-transactions-api';
import { RootState } from '@/store/store';
import { Download } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { buildModuleQuery, defaultFromInput, downloadModuleCsv } from '../module-history-shared';
import ModuleTransactionModal from '../module-transaction-modal';
import { useModuleHistoryScope } from '../use-module-history-scope';
import { FilterValues, getDefaultFilterValues } from './advanced-filters';
import type { FilterFacets } from './advanced-filters/schema';
import ReservationDetailModal from './components/modals/reservation-detail-modal';
import ReservationHistoryTable from './components/table/reservation-history-table';
import { Reservation } from './types/types';

const PAGE_SIZE = 20;

const ReservationHistoryView = ({ isOrganizer = false }: { isOrganizer?: boolean }) => {
  const { user } = useSelector((state: RootState) => state.userSlice);
  const [page, setPage] = useState(1);
  const [latestStateOnly, setLatestStateOnly] = useState(true);
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Default: reservation slots of the last 30 days and everything ahead (To left open).
  const [dateBasis, setDateBasis] = useState('slot_start');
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
    { isAdmin: !isOrganizer, module: 'reservations', page, limit: PAGE_SIZE, ...queryParams },
    { skip: invalidRange || !ready }
  );

  // Filter-panel options of the header scope.
  const { data: facets } = useGetModuleHistoryFacetsQuery(
    { isAdmin: !isOrganizer, module: 'reservations', ...facetParams },
    { skip: !scopeReady }
  ) as { data?: FilterFacets };

  const rows: Reservation[] = data?.rows ?? [];
  const totalPages: number = data?.meta?.totalPages ?? 1;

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

  const handleView = (reservation: Reservation) => {
    setSelectedReservation(reservation);
    detailModal.onTrue();
  };

  const handleCloseDetail = () => {
    detailModal.onFalse();
    setSelectedReservation(null);
  };

  const handleExport = async () => {
    setIsExporting(true);
    await downloadModuleCsv(user?.token, API_ROUTES.MODULE_HISTORY_EXPORT(!isOrganizer, 'reservations'), queryParams, 'pleis-reservations');
    setIsExporting(false);
  };

  return (
    <div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Reservations</h1>

        <Button
          variant="default"
          className="flex items-center gap-2"
          disabled={invalidRange || !data?.meta?.total || isExporting}
          onClick={handleExport}
        >
          <Download className="h-4 w-4" />
          {isExporting ? 'Exporting…' : 'Export to CSV'}
        </Button>
      </div>

      {isError && (
        <p role="alert" className="text-destructive mt-4 text-sm">
          Could not load the reservations.{' '}
          <button type="button" className="underline" onClick={() => refetch()}>
            Try again
          </button>
        </p>
      )}

      <ReservationHistoryTable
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
        scopeCompanyId={isOrganizer ? 'organizer' : companyId || undefined}
        facets={facets}
      />

      <ModuleTransactionModal
        open={detailModal.value}
        onClose={handleCloseDetail}
        orderId={selectedReservation?.reservationDocId}
        isOrganizer={isOrganizer}
        fallback={<ReservationDetailModal open={detailModal.value} onClose={handleCloseDetail} reservation={selectedReservation} />}
      />
    </div>
  );
};

export default ReservationHistoryView;
