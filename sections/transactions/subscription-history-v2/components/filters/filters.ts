import { SubscriptionTransaction } from '../../types/types';

export type QuickFilter = 'failed' | 'without_invoice' | 'first_payments';

export const QUICK_FILTER_OPTIONS: { value: QuickFilter; label: string }[] = [
  { value: 'failed', label: 'Failed' },
  { value: 'without_invoice', label: 'Without an invoice' },
  { value: 'first_payments', label: 'First payments' },
];

const QUICK_FILTER_PREDICATES: Record<QuickFilter, (transaction: SubscriptionTransaction) => boolean> = {
  failed: (transaction) => transaction.status === 'failed',
  without_invoice: (transaction) => !transaction.invoice,
  first_payments: (transaction) => transaction.type === 'first_payment',
};

export const matchesQuickFilters = (transaction: SubscriptionTransaction, active: QuickFilter[]): boolean =>
  active.every((filter) => QUICK_FILTER_PREDICATES[filter](transaction));

export const matchesSearch = (transaction: SubscriptionTransaction, query: string): boolean => {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return true;

  const fields = [transaction.company, transaction.description, transaction.invoice?.number];
  return fields.some((field) => field?.toLowerCase().includes(trimmed));
};
