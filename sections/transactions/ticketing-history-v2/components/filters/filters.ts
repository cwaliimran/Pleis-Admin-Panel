import { Ticket } from '../../types/types';

export const DATE_BASIS_OPTIONS = [
  { value: 'created_at', label: 'Created · created_at' },
  { value: 'event_start_at', label: 'Event start · event start' },
  { value: 'event_end_at', label: 'Event end · event end' },
  { value: 'superseded_at', label: 'Superseded · superseded_at' },
  { value: 'scanned_at', label: 'Last scan · last scan time' },
];

export const matchesSearch = (ticket: Ticket, query: string): boolean => {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return true;

  const fields = [ticket.ticketId, ticket.billkoItemCode, ticket.owner.name, ticket.owner.email, ticket.eventName];
  return fields.some((field) => field?.toLowerCase().includes(trimmed));
};

export const matchesDateRange = (ticket: Ticket, basis: string, from: string, to: string): boolean => {
  if (!from && !to) return true;

  // Fixture timestamps and picker values both represent Europe/Zagreb wall time.
  const [day, month, year, time] = ticket.createdAt.split(/[ /]/);
  const createdAt = `${year}-${month}-${day}T${time}`;
  const timestamps: Record<string, string | undefined> = {
    created_at: createdAt,
    event_start_at: ticket.eventStartAt,
    event_end_at: ticket.eventEndAt,
    superseded_at: ticket.supersededAt,
    scanned_at: ticket.scannedAt,
  };
  const timestamp = timestamps[basis];

  return Boolean(timestamp && (!from || timestamp >= from) && (!to || timestamp <= to));
};
