import { LoyaltyEntry } from '../../types/types';

export const DATE_BASIS_OPTIONS = [{ value: 'created_at', label: 'Created · created_at' }];

export const getDateBasisName = (basis: string): string => DATE_BASIS_OPTIONS.find((option) => option.value === basis)?.label.split(' · ')[0] ?? basis;

export const matchesSearch = (entry: LoyaltyEntry, query: string): boolean => {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return true;

  const fields = [entry.userName, entry.description, entry.reward?.label, entry.transactionId];
  return fields.some((field) => field?.toLowerCase().includes(trimmed));
};

const toIsoWallTime = (timestamp: string): string => {
  const [day, month, year, time] = timestamp.split(/[ /]/);
  return `${year}-${month}-${day}T${time}`;
};

export const matchesDateRange = (entry: LoyaltyEntry, basis: string, from: string, to: string): boolean => {
  if (!from && !to) return true;

  const timestamps: Record<string, string> = { created_at: toIsoWallTime(entry.timestamp) };
  const timestamp = timestamps[basis];

  return Boolean(timestamp && (!from || timestamp >= from) && (!to || timestamp <= to));
};
