import type { CustomBadgeVariant } from '@/components/ui/custom-badge';
import { CollectionStatus, EntryType, LoyaltyScope } from '../types/types';

export const ENTRY_TYPE_CONFIG: Record<EntryType, { label: string; variant: CustomBadgeVariant }> = {
  earn: { label: 'Earned', variant: 'success' },
  spend: { label: 'Redeemed', variant: 'error' },
  reward_grant: { label: 'Granted', variant: 'info' },
  reversal: { label: 'Reversed', variant: 'error' },
  manual_adjustment: { label: 'Adjusted', variant: 'info' },
  expire: { label: 'Expired', variant: 'default' },
};

export const SCOPE_CONFIG: Record<LoyaltyScope, { label: string; variant: CustomBadgeVariant }> = {
  local: { label: 'Local', variant: 'info' },
  global: { label: 'Global', variant: 'default' },
};

export const COLLECTION_CONFIG: Record<CollectionStatus, { label: string; variant: CustomBadgeVariant }> = {
  collected: { label: 'collected', variant: 'default' },
  uncollected: { label: 'uncollected', variant: 'warning' },
};

export const POINTS_CLASS = (points: number): string => {
  if (points > 0) return 'text-green-600 dark:text-green-400';
  if (points < 0) return 'text-red-500';
  return 'text-gray-500 dark:text-gray-400';
};
