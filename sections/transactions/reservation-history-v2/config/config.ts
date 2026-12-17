import type { CustomBadgeVariant } from '@/components/ui/custom-badge';
import { ReservationCondition, ReservationStatus, ReservationTypeCategory, SettlementStatus, VoucherStatus } from '../types/types';

export const RESERVATION_TYPE_CONFIG: Record<ReservationTypeCategory, { label: string; dotClassName: string }> = {
  standard_table: { label: 'Standard table', dotClassName: 'bg-cyan-500' },
  vip_booth: { label: 'VIP booth', dotClassName: 'bg-violet-500' },
  group_table: { label: 'Group table', dotClassName: 'bg-amber-400' },
};

export const CONDITION_CONFIG: Record<ReservationCondition, { label: string; variant: CustomBadgeVariant }> = {
  free: { label: 'free', variant: 'default' },
  minimum_spend: { label: 'min spend', variant: 'info' },
};

/** Same names as the Reservations page (RESERVATION_STATUS_CONFIG, prototype v3.2), in its filter order. */
export const STATUS_CONFIG: Record<ReservationStatus, { label: string; variant: CustomBadgeVariant }> = {
  need_confirmation: { label: 'Need confirmation', variant: 'warning' },
  awaiting_payment: { label: 'Awaiting payment', variant: 'warning' },
  confirmed: { label: 'Confirmed', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'error' },
  cancelled: { label: 'Cancelled', variant: 'error' },
  expired: { label: 'Expired', variant: 'default' },
  checked_in: { label: 'Checked in', variant: 'info' },
  no_show: { label: 'No-show', variant: 'error' },
};

export const statusLabel = (status: ReservationStatus | string): string =>
  STATUS_CONFIG[status as ReservationStatus]?.label ?? status;

export const VOUCHER_STATUS_CONFIG: Record<VoucherStatus, { variant: CustomBadgeVariant }> = {
  ISSUED: { variant: 'info' },
  PARTIALLY_USED: { variant: 'warning' },
  USED: { variant: 'default' },
  EXPIRED: { variant: 'default' },
  CANCELLED: { variant: 'default' },
  FORFEITED: { variant: 'error' },
};

export const SETTLEMENT_CONFIG: Record<Exclude<SettlementStatus, null>, { label: string; variant: CustomBadgeVariant }> = {
  PENDING: { label: 'Pending', variant: 'warning' },
  HELD: { label: 'Held', variant: 'info' },
  SETTLED: { label: 'Settled', variant: 'success' },
  EXCLUDED: { label: 'Excluded', variant: 'error' },
  NO_TRANSACTION: { label: 'No transaction', variant: 'default' },
};
