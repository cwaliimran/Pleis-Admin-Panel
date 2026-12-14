'use client';

import { ComponentProps } from 'react';
import HistoryDateFilters from '../../../history-date-filters';
import { DATE_BASIS_OPTIONS } from './filters';

const TransactionHistoryFilters = (props: Omit<ComponentProps<typeof HistoryDateFilters>, 'options'>) => (
  <HistoryDateFilters {...props} options={DATE_BASIS_OPTIONS} />
);

export default TransactionHistoryFilters;
