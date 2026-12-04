'use client';

import { Button } from '@/components/ui/button';
import { useBoolean } from '@/hooks/useBoolean';
import { showSuccess } from '@/utils/toast';
import { Download } from 'lucide-react';
import { useMemo, useState } from 'react';
import { FilterValues, getDefaultFilterValues, matchesAdvancedFilters } from './advanced-filters';
import TicketDetailModal from './components/modals/ticket-detail-modal';
import TicketingHistoryTable from './components/table/ticketing-history-table';
import { matchesDateRange, matchesSearch } from './components/filters/filters';
import { ALL_MOCK_TICKETS, ALL_MOCK_TICKETS_WITH_SUPERSEDED, MOCK_ORGANIZER_COMPANY, MOCK_PAGE_SIZE } from './data/mock-data';
import { Ticket } from './types/types';

const TicketingHistoryView = ({ isOrganizer = false }: { isOrganizer?: boolean }) => {
  const [page, setPage] = useState(1);
  const [latestStateOnly, setLatestStateOnly] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  const [dateBasis, setDateBasis] = useState('created_at');
  const [fromDate, setFromDate] = useState('2026-04-01T00:00');
  const [toDate, setToDate] = useState('2026-09-01T00:00');
  const [search, setSearch] = useState('');
  const [advancedFilters, setAdvancedFilters] = useState<FilterValues>(getDefaultFilterValues);

  const detailModal = useBoolean();

  const filteredData = useMemo(() => {
    const source = latestStateOnly ? ALL_MOCK_TICKETS : ALL_MOCK_TICKETS_WITH_SUPERSEDED;

    return source
      .filter((ticket) => !isOrganizer || ticket.company === MOCK_ORGANIZER_COMPANY)
      .filter((ticket) => matchesDateRange(ticket, dateBasis, fromDate, toDate))
      .filter((ticket) => matchesSearch(ticket, search))
      .filter((ticket) => matchesAdvancedFilters(ticket, advancedFilters));
  }, [isOrganizer, dateBasis, fromDate, toDate, search, advancedFilters, latestStateOnly]);

  const totalRecords = filteredData.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / MOCK_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const data = filteredData.slice((currentPage - 1) * MOCK_PAGE_SIZE, currentPage * MOCK_PAGE_SIZE);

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
    setAdvancedFilters(values);
    setPage(1);
  };

  const handleClearAdvancedFilters = () => {
    setSearch('');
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

        <Button variant="default" className="flex items-center gap-2" onClick={() => showSuccess('Exporting ticketing history to CSV')}>
          <Download className="h-4 w-4" />
          Export to CSV
        </Button>
      </div>

      <TicketingHistoryTable
        data={data}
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
      />

      <TicketDetailModal open={detailModal.value} onClose={handleCloseDetail} ticket={selectedTicket} />
    </div>
  );
};

export default TicketingHistoryView;
