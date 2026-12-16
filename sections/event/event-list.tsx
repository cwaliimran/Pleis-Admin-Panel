'use client';

import { useCompanySelection } from '@/app/common/header/company-selection-storage';
import ConfirmDialog from '@/components/comfirm-dialog/confirm-dialog';
import EventConfirmDialog from '@/components/comfirm-dialog/event-confirm-dialog';
import { Button } from '@/components/ui/button';
import { useBoolean } from '@/hooks/useBoolean';
import { useCompanySelectionState } from '@/hooks/useCompanySelectionState';
import { EventTable } from '@/sections/event';
import { useDeleteeventMutation, useGeteventsQuery } from '@/store/Reducer/events';
import { formatDate } from '@/utils/format-time';
import { Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useTicketingLocked } from '@/hooks/useOrganizerModules';

type OrganizationListProps = {
  userType?: 'organizer' | 'super-admin';
  organization?: string;
};

const EventList = ({ userType, organization }: OrganizationListProps) => {
  const router = useRouter();
  const deleteModal = useBoolean();
  const recurringDeleteModal = useBoolean();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteEvent] = useDeleteeventMutation();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeletingAllEvents, setIsDeletingAllEvents] = useState(false);

  const { organizationId } = useCompanySelectionState();
  const { organizerOrganizationIds } = useCompanySelection();

  // Separate state for better control
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<string>('');
  const [selectedOrganization, setSelectedOrganization] = useState<string>(organization || '');
  const [selectedVenue, setSelectedVenue] = useState<string>('');
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [sortBy, setSortBy] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<string>('');

  const handleSortChange = (newSortBy: string, newSortOrder: string) => {
    setSortBy(newSortBy);
    setSortOrder(newSortOrder);
    setPage(1);
  };

  const {
    data: apiData,
    isLoading,
    isFetching,
    refetch,
  } = useGeteventsQuery({
    page: page - 1,
    search,
    limit,
    status: status === 'all' ? undefined : status,
    date: date ? formatDate(date) : undefined,
    startDate: startDate ? formatDate(startDate) : undefined,
    endDate: endDate ? formatDate(endDate) : undefined,
    // ...(organization ? { organization } : {}),
    organization: userType === 'organizer' ? organizerOrganizationIds : selectedOrganization || undefined,
    venue: selectedVenue || undefined,
    organizationId, // This param is just to recall header data fetching when organization changes
    sortBy: sortBy || undefined,
    sortOrder: sortOrder || undefined,
  });

  const handleDelete = (data: any) => {
    if (!data) return;

    // If parentEvent is null, it's a parent/non-recurring event - use simple delete
    if (data?.recurringMeta?.parentEvent === null) {
      setDeleteId(data?._id);
      deleteModal.onTrue();
    } else {
      // It's a recurring child event - show options to delete single or all future
      setDeleteId(data?._id);
      recurringDeleteModal.onTrue();
    }
  };

  const onDelete = async (scope: string) => {
    if (!deleteId) return;

    if (scope === 'future') {
      setIsDeletingAllEvents(true);
    } else {
      setIsDeleting(true);
    }

    try {
      const payload = {
        id: deleteId,
        scope,
      };

      const res = await deleteEvent(payload).unwrap();

      if (res?.data) {
        refetch();
      }

      deleteModal.onFalse();
      recurringDeleteModal.onFalse();
      setDeleteId(null);
    } catch (error) {
      console.log('Failed to delete event', error);
    } finally {
      setIsDeleting(false);
      setIsDeletingAllEvents(false);
    }
  };

  // Ticketing not in force or no Billko key: no new events (backend enforces the same).
  const ticketingLocked = useTicketingLocked();
  const handleNavigateToCreate = () => {
    if (userType === 'super-admin') {
      router.push('/super-admin/events/create-event');
    } else {
      router.push('/organizer/events/create-event');
    }
  };

  // Pagination and filter handlers
  const onPageChange = (newPage: number) => {
    setPage(newPage);
  };

  const onLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
  };

  const onSearchChange = (searchTerm: string) => {
    setSearch(searchTerm);
    setPage(1);
  };

  const onStatusChange = (newStatus: string) => {
    setStatus(newStatus);
    setPage(1);
  };

  const onOrganizationChange = (newOrganization: string) => {
    setSelectedOrganization(newOrganization);
    setPage(1);
  };

  const onVenueChange = (newVenue: string) => {
    setSelectedVenue(newVenue);
    setPage(1);
  };

  const onSingleDateChange = (newDate: Date | undefined) => {
    setDate(newDate);
    if (newDate) {
      setStartDate(undefined);
      setEndDate(undefined);
    }
    setPage(1);
  };

  const onDateChange = (newStartDate: Date | undefined, newEndDate: Date | undefined) => {
    setStartDate(newStartDate);
    setEndDate(newEndDate);
    if (newStartDate !== undefined || newEndDate !== undefined) {
      setDate(undefined);
    }
    setPage(1);
  };

  const onResetFilters = () => {
    setPage(1);
    setLimit(10);
    setSearch('');
    setStatus('');
    setSelectedOrganization('');
    setSelectedVenue('');
    setDate(undefined);
    setStartDate(undefined);
    setEndDate(undefined);
    setSortBy('');
    setSortOrder('');
  };

  return (
    <div>
      {/* Create Event Button */}
      <div className="mt-3 flex w-full items-center justify-end md:mt-0">
        {!organization && (
          <Button
            className="bg-primary hover:bg-primary/80 cursor-pointer rounded-4xl py-2 text-white"
            onClick={handleNavigateToCreate}
            disabled={ticketingLocked}
          >
            <Plus />
            Create Event
          </Button>
        )}
      </div>

      {/* Simple Delete Confirmation Dialog - for parent/non-recurring events */}
      <ConfirmDialog
        open={deleteModal.value}
        title="Delete Event"
        content="Are you sure you want to delete this event? This action cannot be undone."
        onClose={() => {
          deleteModal.onFalse();
          setDeleteId(null);
        }}
        onConfirm={() => onDelete('single')}
        isLoading={isDeleting}
      />

      {/* Recurring Delete Confirmation Dialog - for recurring child events */}
      {recurringDeleteModal.value && (
        <EventConfirmDialog
          open={recurringDeleteModal.value}
          title="Delete Event"
          content="Are you sure you want to delete this event? This action cannot be undone."
          onClose={() => {
            recurringDeleteModal.onFalse();
            setDeleteId(null);
          }}
          onConfirm={onDelete}
          isLoading={isDeleting}
          isLoadingForAllEventsDelete={isDeletingAllEvents}
        />
      )}

      {/* Event Table */}
      <EventTable
        data={apiData?.data}
        loading={isLoading || isFetching}
        handleDelete={handleDelete}
        onPageChange={onPageChange}
        onLimitChange={onLimitChange}
        onSearch={onSearchChange}
        search={search}
        limit={limit}
        page={page}
        status={status}
        onStatusChange={onStatusChange}
        organization={selectedOrganization}
        onOrganizationChange={onOrganizationChange}
        venue={selectedVenue}
        onVenueChange={onVenueChange}
        date={date}
        onSingleDateChange={onSingleDateChange}
        startDate={startDate}
        endDate={endDate}
        onDateChange={onDateChange}
        onResetFilters={onResetFilters}
        meta={apiData?.meta}
        userType={userType}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSortChange={handleSortChange}
      />
    </div>
  );
};

export default EventList;
