import type { CustomBadgeVariant } from '@/components/ui/custom-badge';
import { DocumentCode, FiscalizationStatus, SettlementStatus, TransactionCategory, TransactionStatus } from '../types/types';

export const CATEGORY_CONFIG: Record<TransactionCategory, { label: string; dotClassName: string }> = {
  ticketing: { label: 'Ticketing', dotClassName: 'bg-violet-500' },
  ordering: { label: 'Ordering', dotClassName: 'bg-cyan-500' },
  reservations: { label: 'Reservations', dotClassName: 'bg-amber-400' },
  subscriptions: { label: 'Subscriptions', dotClassName: 'bg-slate-400' },
  loyalty: { label: 'Loyalty', dotClassName: 'bg-pink-500' },
};

export const TRANSACTION_STATUS_VARIANTS: Record<TransactionStatus, CustomBadgeVariant> = {
  pending: 'warning',
  awaiting_confirmation: 'warning',
  awaiting_payment: 'warning',
  completed: 'success',
  failed: 'error',
  cancelled: 'default',
  expired: 'default',
  refunded: 'info',
  partially_refunded: 'info',
};

export const SETTLEMENT_VARIANTS: Record<Exclude<SettlementStatus, null>, CustomBadgeVariant> = {
  PENDING: 'warning',
  HELD: 'info',
  PAID: 'success',
  EXCLUDED: 'error',
};

export const FISCALIZATION_VARIANTS: Record<Exclude<FiscalizationStatus, null>, CustomBadgeVariant> = {
  NOT_FISCALIZED: 'default',
  FISCALIZED: 'success',
  FISCALIZATION_FAILED: 'error',
};

export const DOCUMENT_LABEL: Record<DocumentCode, string> = {
  INV: 'INV',
  CONF: 'CONF',
  STORNO: 'STORNO',
  ERACUN: 'eRAČUN',
};
