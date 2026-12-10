import { LoyaltyEntry } from '../types/types';
import { FilterValues, RangeValue } from './types';

const ORGANIZATION_LABELS: Record<string, string> = {
  'pleis-cabaret': 'PLEIS Cabaret',
  nokturno: 'Nokturno',
  'alcatraz-zagreb': 'Alcatraz Zagreb',
};

const COMPANY_LABELS: Record<string, string> = {
  'cabaret-grupa': 'Cabaret Grupa d.o.o.',
  'nokturno-ugostiteljstvo': 'Nokturno Ugostiteljstvo d.o.o.',
  'alcatraz-events': 'Alcatraz Events j.d.o.o.',
};

const inRange = (value: number, range: RangeValue): boolean => {
  if (range.min !== '' && value < Number(range.min)) return false;
  if (range.max !== '' && value > Number(range.max)) return false;
  return true;
};

const asStringArray = (value: FilterValues[string]): string[] => (Array.isArray(value) ? value : []);
const asString = (value: FilterValues[string]): string => (typeof value === 'string' ? value : '');
const asRange = (value: FilterValues[string]): RangeValue => (typeof value === 'object' && 'min' in (value as object) ? (value as RangeValue) : { min: '', max: '' });
const isSet = (value: string): boolean => Boolean(value) && value !== 'any';

const matchesScope = (entry: LoyaltyEntry, values: FilterValues): boolean => {
  const loyaltyScopes = asStringArray(values.loyaltyScope);
  if (loyaltyScopes.length && !loyaltyScopes.includes(entry.scope)) return false;

  const company = asString(values.company);
  const organizations = asStringArray(values.organization);
  if (!isSet(company) && !organizations.length) return true;
  // A global entry with no organization does not belong to any one organization.
  if (!entry.organization) return false;

  if (isSet(company) && entry.company !== COMPANY_LABELS[company]) return false;
  if (organizations.length && !organizations.some((organization) => ORGANIZATION_LABELS[organization] === entry.organization)) return false;
  return true;
};

const matchesEntry = (entry: LoyaltyEntry, values: FilterValues): boolean => {
  const entryTypes = asStringArray(values.entryType);
  if (entryTypes.length && !entryTypes.includes(entry.entryType)) return false;

  const sourceTypes = asStringArray(values.sourceType);
  if (sourceTypes.length && !sourceTypes.includes(entry.sourceType)) return false;
  return true;
};

const matchesPoints = (entry: LoyaltyEntry, values: FilterValues): boolean =>
  inRange(entry.points, asRange(values.pointsChange)) &&
  inRange(entry.basePoints, asRange(values.basePoints)) &&
  inRange(entry.balanceAfter, asRange(values.balanceAfter));

export const matchesAdvancedFilters = (entry: LoyaltyEntry, values: FilterValues): boolean =>
  matchesScope(entry, values) && matchesEntry(entry, values) && matchesPoints(entry, values);
