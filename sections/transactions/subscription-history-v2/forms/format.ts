import { format, parseISO } from 'date-fns';

export const formatEuro = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return '—';
  return `€${value.toFixed(2)}`;
};

export const formatPercent = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return '—';
  return `${value.toFixed(2)} %`;
};

export const formatDate = (value: string): string => format(parseISO(value), 'd MMM yyyy');
