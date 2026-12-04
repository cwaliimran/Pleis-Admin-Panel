import { endOfMinute, parseISO } from 'date-fns';
import { capturedTimestamp } from '../../forms/format';
import { Transaction, TransactionDateBasis } from '../../types/types';

export const DATE_BASIS_OPTIONS = [
  { value: 'captured_at', label: 'Captured · captured_at' },
  { value: 'created_at', label: 'Created · created_at' },
  { value: 'updated_at', label: 'Updated · updated_at' },
  { value: 'payout_eligible_at', label: 'Service completed · payout_eligible_at' },
  { value: 'settled_at', label: 'Settled · settled_at' },
  { value: 'fiscalized_at', label: 'Fiscalized · fiscalized_at' },
  { value: 'document_generated_at', label: 'Document generated · document_generated_at' },
  { value: 'excluded_at', label: 'Excluded · excluded_at' },
];

export const matchesDateRange = (transaction: Transaction, dateBasis: string, from: string, to: string): boolean => {
  if (!from && !to) return true;
  const value = dateBasis === 'captured_at' ? transaction.capturedAt : transaction.dates?.[dateBasis as Exclude<TransactionDateBasis, 'captured_at'>];
  const timestamp = capturedTimestamp(value ?? null);
  if (timestamp === null) return false;
  return (!from || timestamp >= parseISO(from).getTime()) && (!to || timestamp <= endOfMinute(parseISO(to)).getTime());
};
