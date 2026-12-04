'use client';

import { Button } from '@/components/ui/button';
import { useBoolean } from '@/hooks/useBoolean';
import { showSuccess } from '@/utils/toast';
import { Download } from 'lucide-react';
import { useMemo, useState } from 'react';
import { FilterValues, getDefaultFilterValues, matchesAdvancedFilters } from './advanced-filters';
import LoyaltyDetailModal from './components/modals/loyalty-detail-modal';
import LoyaltyHistoryTable from './components/table/loyalty-history-table';
import { matchesDateRange, matchesSearch } from './components/filters/filters';
import { ALL_MOCK_LOYALTY_ENTRIES, MOCK_ORGANIZER_COMPANY, MOCK_PAGE_SIZE } from './data/mock-data';
import { LoyaltyEntry } from './types/types';

const LoyaltyHistoryView = ({ isOrganizer = false }: { isOrganizer?: boolean }) => {
  const [page, setPage] = useState(1);
  const [selectedEntry, setSelectedEntry] = useState<LoyaltyEntry | null>(null);

  const [dateBasis, setDateBasis] = useState('created_at');
  const [fromDate, setFromDate] = useState('2026-04-01T00:00');
  const [toDate, setToDate] = useState('2026-09-01T00:00');
  const [search, setSearch] = useState('');
  const [advancedFilters, setAdvancedFilters] = useState<FilterValues>(getDefaultFilterValues);

  const detailModal = useBoolean();

  const filteredData = useMemo(
    () =>
      ALL_MOCK_LOYALTY_ENTRIES.filter((entry) => !isOrganizer || entry.company === MOCK_ORGANIZER_COMPANY)
        .filter((entry) => matchesDateRange(entry, dateBasis, fromDate, toDate))
        .filter((entry) => matchesSearch(entry, search))
        .filter((entry) => matchesAdvancedFilters(entry, advancedFilters)),
    [isOrganizer, dateBasis, fromDate, toDate, search, advancedFilters]
  );

  const totalPages = Math.max(1, Math.ceil(filteredData.length / MOCK_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const data = filteredData.slice((currentPage - 1) * MOCK_PAGE_SIZE, currentPage * MOCK_PAGE_SIZE);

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
    setAdvancedFilters(values);
    setPage(1);
  };

  const handleClearAdvancedFilters = () => {
    setSearch('');
    setAdvancedFilters(getDefaultFilterValues());
    setPage(1);
  };

  const handleView = (entry: LoyaltyEntry) => {
    setSelectedEntry(entry);
    detailModal.onTrue();
  };

  const handleCloseDetail = () => {
    detailModal.onFalse();
    setSelectedEntry(null);
  };

  return (
    <div>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Loyalty</h1>
        </div>

        <Button variant="default" className="flex items-center gap-2" onClick={() => showSuccess('Exporting loyalty history to CSV')}>
          <Download className="h-4 w-4" />
          Export to CSV
        </Button>
      </div>

      <LoyaltyHistoryTable
        data={data}
        currentPage={currentPage}
        totalPages={totalPages}
        shownCount={data.length}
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
      />

      <LoyaltyDetailModal open={detailModal.value} onClose={handleCloseDetail} entry={selectedEntry} />
    </div>
  );
};

export default LoyaltyHistoryView;
