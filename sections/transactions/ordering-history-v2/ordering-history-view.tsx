'use client';

import { Button } from '@/components/ui/button';
import { useBoolean } from '@/hooks/useBoolean';
import { showSuccess } from '@/utils/toast';
import { Download } from 'lucide-react';
import { useMemo, useState } from 'react';
import { FilterValues, getDefaultFilterValues, matchesAdvancedFilters } from './advanced-filters';
import { matchesDateRange, matchesSearch } from './components/filters/filters';
import OrderDetailModal from './components/modals/order-detail-modal';
import OrderingHistoryTable from './components/table/ordering-history-table';
import { ALL_MOCK_ORDERS, ALL_MOCK_ORDERS_WITH_SUPERSEDED, MOCK_ORGANIZER_COMPANY, MOCK_PAGE_SIZE } from './data/mock-data';
import { Order } from './types/types';

interface OrderingHistoryViewProps {
  isOrganizer?: boolean;
}

const OrderingHistoryView = ({ isOrganizer = false }: OrderingHistoryViewProps) => {
  const scopeCompany = isOrganizer ? MOCK_ORGANIZER_COMPANY : undefined;

  const [page, setPage] = useState(1);
  const [latestStateOnly, setLatestStateOnly] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const [dateBasis, setDateBasis] = useState('order_created_at');
  const [fromDate, setFromDate] = useState('2026-04-01T00:00');
  const [toDate, setToDate] = useState('2026-09-01T00:00');
  const [search, setSearch] = useState('');
  const [advancedFilters, setAdvancedFilters] = useState<FilterValues>(getDefaultFilterValues);

  const detailModal = useBoolean();

  const filteredData = useMemo(() => {
    const source = latestStateOnly ? ALL_MOCK_ORDERS : ALL_MOCK_ORDERS_WITH_SUPERSEDED;

    return source
      .filter((order) => !scopeCompany || order.company === scopeCompany.name)
      .filter((order) => matchesDateRange(order, dateBasis, fromDate, toDate))
      .filter((order) => matchesSearch(order, search))
      .filter((order) => matchesAdvancedFilters(order, advancedFilters));
  }, [scopeCompany, dateBasis, fromDate, toDate, search, advancedFilters, latestStateOnly]);

  const totalRecords = filteredData.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / MOCK_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const data = filteredData.slice((currentPage - 1) * MOCK_PAGE_SIZE, currentPage * MOCK_PAGE_SIZE);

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
    setAdvancedFilters(values);
    setPage(1);
  };

  const handleClearAdvancedFilters = () => {
    setSearch('');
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

  return (
    <div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Ordering</h1>

        <Button
          className="flex items-center gap-2 bg-blue-600 text-white hover:bg-blue-700"
          onClick={() => showSuccess('Exporting ordering history to CSV')}
        >
          <Download className="h-4 w-4" />
          Export to CSV
        </Button>
      </div>

      <OrderingHistoryTable
        data={data}
        currentPage={currentPage}
        totalPages={totalPages}
        shownCount={data.length}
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
        scopeCompanyId={scopeCompany?.id}
      />

      <OrderDetailModal open={detailModal.value} onClose={handleCloseDetail} order={selectedOrder} />
    </div>
  );
};

export default OrderingHistoryView;
