import type { CustomBadgeVariant } from '@/components/ui/custom-badge';
import { CardBrand, SubscriptionTransactionStatus, SubscriptionTransactionType } from '../types/types';

export const TYPE_CONFIG: Record<SubscriptionTransactionType, { label: string }> = {
  first_payment: { label: 'First payment' },
  renewal: { label: 'Renewal' },
  upgrade: { label: 'Upgrade' },
  plan_change: { label: 'Plan change' },
};

export const STATUS_CONFIG: Record<SubscriptionTransactionStatus, { label: string; variant: CustomBadgeVariant }> = {
  paid: { label: 'Paid', variant: 'success' },
  failed: { label: 'Failed', variant: 'error' },
};

export const CARD_BRAND_CONFIG: Record<CardBrand, { label: string }> = {
  visa: { label: 'Visa' },
  mastercard: { label: 'Mastercard' },
};
