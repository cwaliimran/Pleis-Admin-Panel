import type { CustomBadgeVariant } from '@/components/ui/custom-badge';
import { ChangedVia, FiscalizationStatus, FulfilmentStatus, Order, OrderStatus, PaymentStatus, PaymentType, SettlementStatus } from '../types/types';

const FULFILMENT_TO_STATUS: Record<FulfilmentStatus, OrderStatus> = {
  pending: 'sent',
  confirmed: 'preparing',
  delivered: 'delivered',
  rejected: 'rejected',
  cancelled: 'cancelled',
};

export const getOrderStatus = ({ fulfilment, payment, paymentType }: Pick<Order, 'fulfilment' | 'payment' | 'paymentType'>): OrderStatus => {
  if (fulfilment !== 'delivered') return FULFILMENT_TO_STATUS[fulfilment];
  if (payment === 'paid') return 'paid';
  return paymentType === 'pay_later' ? 'awaiting_payment' : 'delivered';
};

export const FULFILMENT_CONFIG: Record<FulfilmentStatus, { label: string; variant: CustomBadgeVariant }> = {
  pending: { label: 'Pending', variant: 'warning' },
  confirmed: { label: 'Confirmed', variant: 'success' },
  delivered: { label: 'Delivered', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'error' },
  cancelled: { label: 'Cancelled', variant: 'error' },
};

export const PAYMENT_CONFIG: Record<PaymentStatus, { label: string; variant: CustomBadgeVariant }> = {
  unpaid: { label: 'Unpaid', variant: 'warning' },
  paid: { label: 'Paid', variant: 'success' },
};

export const TIMING_LABELS: Record<PaymentType, string> = {
  pay_now: 'Pay now',
  pay_later: 'Pay later · open tab',
};

export const CHANGED_VIA_LABELS: Record<ChangedVia, string> = {
  guest_app: 'guest app',
  mobile_staff_app: 'staff app',
  web_admin_app: 'admin panel',
};

export const SETTLEMENT_CONFIG: Record<Exclude<SettlementStatus, null>, { label: string; variant: CustomBadgeVariant }> = {
  PENDING: { label: 'Pending', variant: 'warning' },
  HELD: { label: 'Held', variant: 'info' },
  SETTLED: { label: 'Settled', variant: 'success' },
  EXCLUDED: { label: 'Excluded', variant: 'error' },
};

export const FISCALIZATION_CONFIG: Record<Exclude<FiscalizationStatus, null>, { label: string; className: string }> = {
  NOT_FISCALIZED: { label: 'Not fiscalized', className: 'text-muted-foreground' },
  FISCALIZED: { label: 'Fiscalized', className: 'text-green-600 dark:text-green-400' },
  FISCALIZATION_FAILED: { label: 'Fiscalization failed', className: 'text-red-500' },
};
