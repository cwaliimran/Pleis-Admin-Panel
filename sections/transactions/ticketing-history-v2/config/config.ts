import type { CustomBadgeVariant } from '@/components/ui/custom-badge';
import { SettlementStatus, TicketStatus } from '../types/types';

export const STATUS_CONFIG: Record<TicketStatus, { variant: CustomBadgeVariant }> = {
  active: { variant: 'success' },
  used: { variant: 'success' },
  partially_used: { variant: 'warning' },
  expired: { variant: 'default' },
  refunded: { variant: 'error' },
  superseded: { variant: 'default' },
  cancelled: { variant: 'error' },
};

export const SETTLEMENT_CONFIG: Record<Exclude<SettlementStatus, null>, { label: string; variant: CustomBadgeVariant }> = {
  PENDING: { label: 'PENDING', variant: 'warning' },
  HELD: { label: 'HELD', variant: 'info' },
  SETTLED: { label: 'SETTLED', variant: 'success' },
  EXCLUDED: { label: 'EXCLUDED', variant: 'error' },
  NO_TRANSACTION: { label: 'no transaction', variant: 'default' },
};
