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

export const STATUS_CONFIG: Record<ReservationStatus, { variant: CustomBadgeVariant }> = {
  new: { variant: 'info' },
  awaiting_payment: { variant: 'warning' },
  confirmed: { variant: 'success' },
  show: { variant: 'success' },
  no_show: { variant: 'error' },
  cancelled: { variant: 'error' },
  expired: { variant: 'default' },
};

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
