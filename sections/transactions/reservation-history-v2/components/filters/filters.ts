import { Reservation } from '../../types/types';

export const DATE_BASIS_OPTIONS = [
  { value: 'slot_start', label: 'Reservation slot' },
  { value: 'created_at', label: 'Created' },
  { value: 'confirmed_at', label: 'Confirmed' },
  { value: 'payment_deadline_at', label: 'Payment deadline' },
  { value: 'checked_in_at', label: 'Checked in' },
  { value: 'no_show_marked_at', label: 'No-show marked' },
  { value: 'updated_at', label: 'Updated' },
];

export const matchesSearch = (reservation: Reservation, query: string): boolean => {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return true;

  const fields = [reservation.reservationId, reservation.guestName, reservation.contactPhone, reservation.voucher?.code];
  return fields.some((field) => field?.toLowerCase().includes(trimmed));
};

export const matchesDateRange = (reservation: Reservation, basis: string, from: string, to: string): boolean => {
  const [day, month, year, time] = reservation.createdAt.split(/[ /]/);
  const timestamp = basis === 'created_at' ? `${year}-${month}-${day}T${time}` : basis === 'slot_start' ? reservation.slotStartsAt : undefined;
  return !timestamp || ((!from || timestamp >= from) && (!to || timestamp <= to));
};
