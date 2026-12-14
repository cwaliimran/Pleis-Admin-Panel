'use client';

import TableHeadCustom from '@/components/table/table-head-custom';
import { Card } from '@/components/ui/card';
import { Table } from '@/components/ui/table';
import TableBodyWrapper from '@/components/ui/table-body-wrapper';
import { ToggleSwitch } from '@/components/ui/toggle-switch';
import { useBoolean } from '@/hooks/useBoolean';
import { useTableSort } from '@/hooks/useTableSort';
import { FC } from 'react';
import HistoryFilterButton from '../../../history-filter-button';
import { countActiveFilters, FilterValues, ReservationFiltersPanel } from '../../advanced-filters';
import type { FilterFacets } from '../../advanced-filters/schema';
import { Reservation } from '../../types/types';
import ReservationHistoryFilters from '../filters/reservation-history-filters';
import ReservationHistoryPagination from '../pagination/reservation-history-pagination';
import ReservationHistoryTableRow from './reservation-history-table-row';

const HEAD_LABEL = [
  { id: 'reservation', label: 'Reservation', align: 'left', sortable: true, sortKey: 'reservationId' },
  { id: 'venueSlot', label: 'Venue / Slot', align: 'left' },
  { id: 'guests', label: 'Guests', align: 'left' },
  { id: 'condition', label: 'Condition', align: 'left' },
  { id: 'voucher', label: 'Voucher', align: 'left' },
  { id: 'status', label: 'Status', align: 'left' },
  { id: 'staff', label: 'Staff', align: 'left' },
  { id: 'createdAt', label: 'Created', align: 'left', sortable: true, sortKey: 'createdAt' },
  { id: 'actions', label: '', align: 'center' },
];

interface ReservationHistoryTableProps {
  data: Reservation[];
  loading?: boolean;
  currentPage: number;
  totalPages: number;
  shownCount: number;
  latestStateOnly: boolean;
  onLatestStateOnlyChange: (value: boolean) => void;
  onPageChange: (page: number) => void;
  onView: (item: Reservation) => void;
  dateBasis: string;
  onDateBasisChange: (value: string) => void;
  fromDate: string;
  toDate: string;
  onDateRangeChange: (from: string, to: string) => void;
  search: string;
  advancedFilters: FilterValues;
  onApplyAdvancedFilters: (values: FilterValues, search: string) => void;
  onClearAdvancedFilters: () => void;
  scopeCompanyId?: string;
  facets?: FilterFacets;
}

const ReservationHistoryTable: FC<ReservationHistoryTableProps> = ({
  data,
  loading,
  currentPage,
  totalPages,
  shownCount,
  latestStateOnly,
  onLatestStateOnlyChange,
  onPageChange,
  onView,
  dateBasis,
  onDateBasisChange,
  fromDate,
  toDate,
  onDateRangeChange,
  search,
  advancedFilters,
  onApplyAdvancedFilters,
  onClearAdvancedFilters,
  scopeCompanyId,
  facets,
}) => {
  const { sortedData, sortConfig, handleSort } = useTableSort({ data });
  const advancedFiltersPanel = useBoolean(false);
  const activeAdvancedFilterCount = countActiveFilters(advancedFilters) + Number(Boolean(search.trim()));

  return (
    <Card className="dark:bg-secondary my-5 gap-4 px-2 shadow-md md:px-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h3 className="ml-2 text-xl font-semibold md:ml-0">Reservation states</h3>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <ToggleSwitch
              checked={latestStateOnly}
              onChange={onLatestStateOnlyChange}
              ariaLabel="Latest state only"
              className={latestStateOnly ? 'bg-blue-600' : ''}
            />
            <span className="text-sm font-medium">Latest state only</span>
          </div>

          <HistoryFilterButton activeCount={activeAdvancedFilterCount} onClick={advancedFiltersPanel.onTrue} />
        </div>
      </div>

      <div className="border-b py-4">
        <ReservationHistoryFilters
          dateBasis={dateBasis}
          onDateBasisChange={onDateBasisChange}
          fromDate={fromDate}
          toDate={toDate}
          onDateRangeChange={onDateRangeChange}
        />
      </div>

      <ReservationFiltersPanel
        open={advancedFiltersPanel.value}
        onOpenChange={advancedFiltersPanel.setValue}
        values={advancedFilters}
        search={search}
        onApply={onApplyAdvancedFilters}
        onClear={onClearAdvancedFilters}
        scopeCompanyId={scopeCompanyId}
        facets={facets}
      />

      <div className="min-h-[45vh] rounded-lg border">
        <Table className="w-full rounded-md border">
          <TableHeadCustom headLabel={HEAD_LABEL} onSort={handleSort} sortConfig={sortConfig} />

          <TableBodyWrapper loading={loading} colSpan={HEAD_LABEL.length} dataLength={sortedData?.length || 0}>
            {sortedData?.map((item) => (
              <ReservationHistoryTableRow key={item.id} item={item} onView={onView} />
            ))}
          </TableBodyWrapper>
        </Table>
      </div>

      <ReservationHistoryPagination
        currentPage={currentPage}
        totalPages={totalPages}
        shownCount={shownCount}
        latestStateOnly={latestStateOnly}
        onPageChange={onPageChange}
      />
    </Card>
  );
};

export default ReservationHistoryTable;
