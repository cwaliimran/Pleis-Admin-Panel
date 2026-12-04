const EURO_FORMAT = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const formatEuro = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return '—';
  return `${value < 0 ? '−' : ''}€${EURO_FORMAT.format(Math.abs(value))}`;
};

export const formatPercent = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return '—';
  return `${value.toFixed(2)} %`;
};

const pad = (value: number) => String(value).padStart(2, '0');

export const isoDateToDots = (isoDate: string): string => {
  const [year, month, day] = isoDate.split('-');
  return `${day}.${month}.${year}`;
};

export const isoDateTimeToDots = (isoDateTime: string): string => {
  const [date, time = '00:00'] = isoDateTime.split('T');
  return `${isoDateToDots(date)} ${time}`;
};

export const nextDayAt = (isoDate: string, time: string): string => {
  const [year, month, day] = isoDate.split('-').map(Number);
  const next = new Date(year, month - 1, day + 1);
  return `${next.getFullYear()}-${pad(next.getMonth() + 1)}-${pad(next.getDate())}T${time}`;
};

export const nowLabel = (): string => {
  const now = new Date();
  return `${pad(now.getDate())}.${pad(now.getMonth() + 1)}.${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
};

export const dotsDateTimeToIso = (value: string): string => {
  const [date, time = '00:00'] = value.split(' ');
  const [day, month, year] = date.split('.');
  return year && month && day ? `${year}-${month}-${day}T${time}` : '';
};
