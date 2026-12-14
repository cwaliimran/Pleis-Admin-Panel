import type { CustomBadgeVariant } from '@/components/ui/custom-badge';
import { FiscalizationCurrentStatus, PayoutStatementStatus } from '../types/types';

export const STATEMENT_STATUS_CONFIG: Record<PayoutStatementStatus, CustomBadgeVariant> = {
  PENDING: 'warning',
  CONFIRMED: 'success',
  CANCELLED: 'default',
};

export const FISCAL_STATUS_CONFIG: Record<FiscalizationCurrentStatus, CustomBadgeVariant> = {
  FISCALIZATION_FAILED: 'error',
  NOT_FISCALIZED: 'default',
};

export const WHITE_PILL_BUTTON =
  'rounded-full border-gray-300 bg-white text-black hover:bg-gray-50 dark:border-gray-600 dark:bg-white dark:text-black dark:hover:bg-gray-100';
