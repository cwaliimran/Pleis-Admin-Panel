/**
 * The only active currency today is the euro. Format money through this helper
 * so a later multi-currency setting has one place to change.
 */
export const ACTIVE_CURRENCY = 'EUR';

export const formatActiveCurrency = (value: number | string | null | undefined): string => {
  const amount = Number(value);
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: ACTIVE_CURRENCY,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
};
