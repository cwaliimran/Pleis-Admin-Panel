import { format, isValid, parseISO } from 'date-fns';

export const formatEuro = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return '—';
  return `€${value.toFixed(2)}`;
};

export const formatPercent = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return '—';
  return `${value.toFixed(2)} %`;
};

// A declined payment has no billing period: empty / invalid dates show as a dash.
export const formatDate = (value: string | null | undefined): string => {
  if (!value) return '—';
  const date = parseISO(value);
  return isValid(date) ? format(date, 'd MMM yyyy') : '—';
};
