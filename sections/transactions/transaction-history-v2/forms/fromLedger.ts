import type { FilterValues, RangeValue } from '../advanced-filters/types';
import type { Transaction, TransactionDateBasis } from '../types/types';

/**
 * API row (GET /admin|organizer/transaction-ledger, Logging Schema v17) →
 * the row shape this screen renders. The API already applies the role's
 * visibility (#8); this only formats dates for display (Europe/Zagreb).
 */
const ZAGREB = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Zagreb',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

export const formatZagreb = (iso?: string | null): string | null => {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const parts = Object.fromEntries(ZAGREB.formatToParts(date).map((part) => [part.type, part.value]));
  return `${parts.day}/${parts.month}/${parts.year} ${parts.hour}:${parts.minute}`;
};

export const fromLedgerRow = (row: Transaction): Transaction => {
  const dates = Object.fromEntries(
    Object.entries(row.dates || {})
      .map(([key, value]) => [key, formatZagreb(value as string)])
      .filter(([, value]) => Boolean(value))
  ) as Partial<Record<Exclude<TransactionDateBasis, 'captured_at'>, string>>;
  const refunded = row.refundedAmount ?? 0;
  const status = row.status === 'completed' && refunded > 0 ? 'partially_refunded' : row.status;
  return {
    ...row,
    status,
    capturedAt: formatZagreb(row.capturedAt) ?? row.capturedAt,
    dates,
  };
};

/* -------------------------------------------------------- query params */

// The advanced-filter values the panel shows → API query parameters.
// Values already use the Logging Schema names the API accepts.
const PILL_PARAMS = [
  'module',
  'transactionType',
  'status',
  'paymentMethod',
  'settlementTrack',
  'settlementStatus',
  'fiscalizationStatus',
  'documentStatus',
  'exclusionReason',
  'invoiceRole',
] as const;
const SELECT_PARAMS = ['company', 'organization', 'refundRelationship', 'batch', 'excludedBy', 'currency'] as const;
const TRISTATE_PARAMS = ['serviceCompleted', 'voucherApplied', 'negativePleisNet'] as const;
const RANGE_PARAMS: Record<string, [string, string]> = {
  grossAmount: ['grossMin', 'grossMax'],
  organizerNet: ['organizerNetMin', 'organizerNetMax'],
  pleisNet: ['pleisNetMin', 'pleisNetMax'],
  serviceFee: ['serviceFeeMin', 'serviceFeeMax'],
  tip: ['tipMin', 'tipMax'],
  commissionRate: ['commissionRateMin', 'commissionRateMax'],
  gatewayCost: ['gatewayCostMin', 'gatewayCostMax'],
};

/** datetime-local value ('yyyy-MM-ddTHH:mm', browser time) → ISO; `end` includes the whole minute. */
const localToIso = (value: string, end = false): string | undefined => {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  if (end) date.setSeconds(59, 999);
  return date.toISOString();
};

export const buildLedgerQuery = (
  values: FilterValues,
  dateBasis: string,
  fromDate: string,
  toDate: string
): Record<string, string | undefined> => {
  const params: Record<string, string | undefined> = {
    dateBasis,
    from: localToIso(fromDate),
    to: localToIso(toDate, true),
  };
  const text = (key: string) => (typeof values[key] === 'string' ? (values[key] as string).trim() : '');
  params.search = text('search') || undefined;
  params.transactionId = text('transactionId') || undefined;
  params.customer = text('customer') || undefined;
  params.email = text('email') || undefined;

  PILL_PARAMS.forEach((key) => {
    const value = values[key];
    if (Array.isArray(value) && value.length) params[key] = value.join(',');
  });
  [...SELECT_PARAMS, ...TRISTATE_PARAMS].forEach((key) => {
    const value = values[key];
    if (typeof value === 'string' && value && value !== 'any') params[key] = value;
  });
  Object.entries(RANGE_PARAMS).forEach(([key, [minKey, maxKey]]) => {
    const range = values[key] as RangeValue | undefined;
    if (range && typeof range === 'object' && 'min' in range) {
      if (range.min !== '') params[minKey] = range.min;
      if (range.max !== '') params[maxKey] = range.max;
    }
  });
  return Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== ''));
};
