import { withFacetOptions } from '../../module-history-shared';
import { FilterOption, FilterSectionDef, FilterValues } from './types';

export const SEARCH_PLACEHOLDER = 'User, description, reward, transaction ID...';

const pills = (...values: string[]): FilterOption[] => values.map((value) => ({ value, label: value }));

// Only the filters GET module-history/loyalty applies (loyaltyHistory.compile), with the
// entry and source types a wallet entry can have. Company and organization options come
// from the API facets.
export const FILTER_SECTIONS: FilterSectionDef[] = [
  {
    id: 'scope',
    label: 'Scope',
    fields: [
      {
        id: 'loyaltyScope',
        label: 'Loyalty scope',
        type: 'pill',
        options: [
          { value: 'local', label: 'Local' },
          { value: 'global', label: 'Global' },
        ],
      },
      { id: 'company', label: 'Company', type: 'pill', superAdminOnly: true, options: [] },
      { id: 'organization', label: 'Organization', type: 'pill', options: [] },
    ],
  },
  {
    id: 'entry',
    label: 'Entry',
    fields: [
      { id: 'entryType', label: 'Entry type', type: 'pill', options: pills('earn', 'spend', 'manual_adjustment', 'reversal') },
      {
        id: 'sourceType',
        label: 'Source type',
        type: 'pill',
        options: pills('purchase', 'challenge', 'badge', 'manual_gift', 'reward_redemption', 'order_cancelled'),
      },
    ],
  },
  {
    id: 'points',
    label: 'Points',
    fields: [
      { id: 'pointsChange', label: 'Points change', type: 'range', unit: 'pts' },
      { id: 'basePoints', label: 'Base points', type: 'range', unit: 'pts' },
      { id: 'balanceAfter', label: 'Balance after', type: 'range', unit: 'pts' },
    ],
  },
];

/** Live option lists from the API (company, organization), keyed by field id. */
export type FilterFacets = Record<string, FilterOption[] | undefined>;

/** The sections the caller sees: an organizer gets no superadmin fields; facets fill the scope options. */
// The company is picked in the page header, so the panel has no Company field.
export const getScopedSections = (isOrganizer: boolean, facets?: FilterFacets): FilterSectionDef[] =>
  withFacetOptions(
    FILTER_SECTIONS.map((section) => ({
      ...section,
      fields: section.fields.filter((field) => field.id !== 'company' && (!isOrganizer || !field.superAdminOnly)),
    })).filter((section) => section.fields.length),
    facets
  );

export const isSectionDisabled = (section: FilterSectionDef, values: FilterValues): boolean => Boolean(section.disabledWhen?.(values));

export const getFieldById = (id: string) => FILTER_SECTIONS.flatMap((section) => section.fields).find((field) => field.id === id);
