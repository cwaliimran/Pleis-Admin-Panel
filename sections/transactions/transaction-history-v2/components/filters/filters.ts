import { endOfMinute, parseISO } from 'date-fns';
import { capturedTimestamp } from '../../forms/format';
import { Transaction, TransactionDateBasis } from '../../types/types';

export const DATE_BASIS_OPTIONS = [
  { value: 'captured_at', label: 'Captured' },
  { value: 'created_at', label: 'Created' },
  { value: 'updated_at', label: 'Updated' },
  { value: 'payout_eligible_at', label: 'Service completed' },
  { value: 'settled_at', label: 'Settled' },
  { value: 'fiscalized_at', label: 'Fiscalized' },
  { value: 'document_generated_at', label: 'Document generated' },
  { value: 'excluded_at', label: 'Excluded' },
];

export const matchesDateRange = (transaction: Transaction, dateBasis: string, from: string, to: string): boolean => {
  if (!from && !to) return true;
  const value = dateBasis === 'captured_at' ? transaction.capturedAt : transaction.dates?.[dateBasis as Exclude<TransactionDateBasis, 'captured_at'>];
  const timestamp = capturedTimestamp(value ?? null);
  if (timestamp === null) return false;
  return (!from || timestamp >= parseISO(from).getTime()) && (!to || timestamp <= endOfMinute(parseISO(to)).getTime());
};
