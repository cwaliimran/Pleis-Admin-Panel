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
import { countActiveFilters, FilterValues, TicketFiltersPanel } from '../../advanced-filters';
import type { FilterFacets } from '../../advanced-filters/schema';
import { Ticket } from '../../types/types';
import TicketingHistoryFilters from '../filters/ticketing-history-filters';
import TicketingHistoryPagination from '../pagination/ticketing-history-pagination';
import TicketingHistoryTableRow from './ticketing-history-table-row';

const HEAD_LABEL = [
  { id: 'ticket', label: 'Ticket', align: 'left', sortable: true, sortKey: 'ticketId' },
  { id: 'event', label: 'Event', align: 'left', sortable: true, sortKey: 'eventName' },
  { id: 'type', label: 'Type', align: 'left' },
  { id: 'action', label: 'Action', align: 'left' },
  { id: 'status', label: 'Status', align: 'left' },
  { id: 'owner', label: 'Owner', align: 'left' },
  { id: 'pricePaid', label: 'Price paid', align: 'left' },
  { id: 'scans', label: 'Scans', align: 'left' },
  { id: 'settlement', label: 'Settlement', align: 'left' },
  { id: 'createdAt', label: 'Created', align: 'left', sortable: true, sortKey: 'createdAt' },
  { id: 'actions', label: '', align: 'center' },
];

interface TicketingHistoryTableProps {
  data: Ticket[];
  loading?: boolean;
  currentPage: number;
  totalPages: number;
  shownCount: number;
  latestStateOnly: boolean;
  onLatestStateOnlyChange: (value: boolean) => void;
  onPageChange: (page: number) => void;
  onView: (item: Ticket) => void;
  dateBasis: string;
  onDateBasisChange: (value: string) => void;
  fromDate: string;
  toDate: string;
  onDateRangeChange: (from: string, to: string) => void;
  search: string;
  advancedFilters: FilterValues;
  onApplyAdvancedFilters: (values: FilterValues, search: string) => void;
  onClearAdvancedFilters: () => void;
  isOrganizer?: boolean;
  facets?: FilterFacets;
}

const TicketingHistoryTable: FC<TicketingHistoryTableProps> = ({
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
  isOrganizer,
  facets,
}) => {
  const { sortedData, sortConfig, handleSort } = useTableSort({ data });
  const advancedFiltersPanel = useBoolean(false);
  const activeAdvancedFilterCount = countActiveFilters(advancedFilters) + Number(Boolean(search.trim()));

  return (
    <Card className="dark:bg-secondary my-5 gap-4 px-2 shadow-md md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xl font-semibold">Ticket states</h3>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2">
            <ToggleSwitch checked={latestStateOnly} onChange={onLatestStateOnlyChange} ariaLabel="Latest state only" />
            <span className="text-sm font-medium">Latest state only</span>
          </div>

          <HistoryFilterButton activeCount={activeAdvancedFilterCount} onClick={advancedFiltersPanel.onTrue} />
        </div>
      </div>

      <div className="border-b py-4">
        <TicketingHistoryFilters
          dateBasis={dateBasis}
          onDateBasisChange={onDateBasisChange}
          fromDate={fromDate}
          toDate={toDate}
          onDateRangeChange={onDateRangeChange}
        />
      </div>

      <TicketFiltersPanel
        open={advancedFiltersPanel.value}
        onOpenChange={advancedFiltersPanel.setValue}
        values={advancedFilters}
        search={search}
        onApply={onApplyAdvancedFilters}
        onClear={onClearAdvancedFilters}
        isOrganizer={isOrganizer}
        facets={facets}
      />

      <div className="rounded-lg border">
        <Table className="min-w-[1120px] [&_td]:px-3 [&_th]:px-3">
          <TableHeadCustom headLabel={HEAD_LABEL} onSort={handleSort} sortConfig={sortConfig} />

          <TableBodyWrapper loading={loading} colSpan={HEAD_LABEL.length} dataLength={sortedData?.length || 0}>
            {sortedData?.map((item) => (
              <TicketingHistoryTableRow key={item.id} item={item} onView={onView} />
            ))}
          </TableBodyWrapper>
        </Table>
      </div>

      <TicketingHistoryPagination
        currentPage={currentPage}
        totalPages={totalPages}
        shownCount={shownCount}
        latestStateOnly={latestStateOnly}
        onPageChange={onPageChange}
      />
    </Card>
  );
};

export default TicketingHistoryTable;
