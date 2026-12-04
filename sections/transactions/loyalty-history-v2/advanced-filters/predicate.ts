import { LoyaltyEntry } from '../types/types';
import { FilterValues, RangeValue, TriState } from './types';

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

const VENUE_LABELS: Record<string, string> = {
  'pleis-cabaret-tkalciceva': 'PLEIS Cabaret — Tkalčićeva',
  'nokturno-jarun': 'Nokturno — Jarun',
  'alcatraz-centar': 'Alcatraz — Centar',
};

const CLUB_LABELS: Record<string, string> = {
  'pleis-cabaret-club': 'PLEIS Cabaret Club',
};

const inRange = (value: number, range: RangeValue): boolean => {
  if (range.min !== '' && value < Number(range.min)) return false;
  if (range.max !== '' && value > Number(range.max)) return false;
  return true;
};

const matchesTriState = (state: TriState, actual: boolean): boolean => state === 'any' || (state === 'yes' ? actual : !actual);

const asStringArray = (value: FilterValues[string]): string[] => (Array.isArray(value) ? value : []);
const asString = (value: FilterValues[string]): string => (typeof value === 'string' ? value : '');
const asRange = (value: FilterValues[string]): RangeValue => (typeof value === 'object' && 'min' in (value as object) ? (value as RangeValue) : { min: '', max: '' });
const isSet = (value: string): boolean => Boolean(value) && value !== 'any';

const matchesScope = (entry: LoyaltyEntry, values: FilterValues): boolean => {
  const loyaltyScopes = asStringArray(values.loyaltyScope);
  if (loyaltyScopes.length && !loyaltyScopes.includes(entry.scope)) return false;

  const club = asString(values.loyaltyClub);
  if (isSet(club) && entry.clubName !== CLUB_LABELS[club]) return false;

  const company = asString(values.company);
  const organizations = asStringArray(values.organization);
  const venue = asString(values.venue);
  const narrowsVenue = isSet(company) || organizations.length > 0 || isSet(venue);

  if (!entry.organization) {
    const includeNoVenue = asString(values.includeEntriesWithNoVenue) as TriState;
    if (includeNoVenue === 'no') return false;
    return !narrowsVenue || includeNoVenue === 'yes';
  }

  if (isSet(company) && entry.company !== COMPANY_LABELS[company]) return false;
  if (organizations.length && !organizations.some((organization) => ORGANIZATION_LABELS[organization] === entry.organization)) return false;
  if (isSet(venue) && entry.venue !== VENUE_LABELS[venue]) return false;
  return true;
};

const matchesEntry = (entry: LoyaltyEntry, values: FilterValues): boolean => {
  const entryTypes = asStringArray(values.entryType);
  if (entryTypes.length && !entryTypes.includes(entry.entryType)) return false;

  const sourceTypes = asStringArray(values.sourceType);
  if (sourceTypes.length && !sourceTypes.includes(entry.sourceType)) return false;

  const earningModes = asStringArray(values.earningMode);
  if (earningModes.length && !earningModes.includes(entry.earningMode)) return false;

  if (!matchesTriState(asString(values.hasTransaction) as TriState, entry.hasTransaction)) return false;
  if (!matchesTriState(asString(values.hasPairedEntry) as TriState, entry.hasPairedEntry)) return false;
  return true;
};

const matchesPoints = (entry: LoyaltyEntry, values: FilterValues): boolean => {
  if (!inRange(entry.points, asRange(values.pointsChange))) return false;
  if (!inRange(entry.basePoints, asRange(values.basePoints))) return false;
  if (entry.billAmount !== undefined && !inRange(entry.billAmount, asRange(values.billAmount))) return false;
  if (!matchesTriState(asString(values.hasPromotion) as TriState, entry.hasPromotion)) return false;

  const promotionTypes = asStringArray(values.promotionType);
  if (promotionTypes.length && !(entry.promotionType && promotionTypes.includes(entry.promotionType))) return false;

  if (!inRange(entry.promotionDelta, asRange(values.promotionContribution))) return false;

  const tier = asString(values.tierAtTime);
  if (isSet(tier) && entry.tierAtTime !== tier) return false;

  const status = asString(values.statusAtTime);
  if (isSet(status) && entry.statusAtTime !== status) return false;

  if (!matchesTriState(asString(values.capApplied) as TriState, entry.capApplied)) return false;
  if (!inRange(entry.balanceAfter, asRange(values.balanceAfter))) return false;
  return true;
};

const matchesRewards = (entry: LoyaltyEntry, values: FilterValues): boolean => {
  const rewardSources = asStringArray(values.rewardSource);
  if (rewardSources.length && !(entry.reward && rewardSources.includes(entry.reward.source))) return false;

  const collection = asString(values.collection);
  if (isSet(collection) && entry.reward?.collection !== collection) return false;

  const specificReward = asString(values.specificReward);
  if (isSet(specificReward) && entry.reward?.label !== specificReward) return false;

  const rewardKinds = asStringArray(values.rewardKind);
  if (rewardKinds.length && !(entry.reward && rewardKinds.includes(entry.reward.kind))) return false;

  if (!matchesTriState(asString(values.qrIssued) as TriState, Boolean(entry.reward?.qrIssued))) return false;

  const collectedBy = asString(values.collectedBy).trim().toLowerCase();
  if (collectedBy && !(entry.reward?.collectedBy || '').toLowerCase().includes(collectedBy)) return false;

  const collectedVia = asString(values.collectedVia);
  if (isSet(collectedVia) && entry.reward?.collectedVia !== collectedVia) return false;
  return true;
};

export const matchesAdvancedFilters = (entry: LoyaltyEntry, values: FilterValues): boolean =>
  matchesScope(entry, values) && matchesEntry(entry, values) && matchesPoints(entry, values) && matchesRewards(entry, values);
