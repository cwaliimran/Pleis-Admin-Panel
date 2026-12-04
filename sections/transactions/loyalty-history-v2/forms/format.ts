export const formatEuro = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return '—';
  return `€${value.toFixed(2)}`;
};

const POINTS_FORMAT = new Intl.NumberFormat('en-US');

export const formatPoints = (value: number): string => POINTS_FORMAT.format(value);

export const formatSignedPoints = (value: number): string => (value > 0 ? `+${formatPoints(value)}` : formatPoints(value));

export const formatPercent = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return '—';
  return `${value.toFixed(2)} %`;
};
