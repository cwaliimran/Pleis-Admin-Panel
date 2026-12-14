import HistoryDateFilters from '../../../history-date-filters';
import { ComponentProps } from 'react';
import { DATE_BASIS_OPTIONS } from './filters';

const TicketingHistoryFilters = (props: Omit<ComponentProps<typeof HistoryDateFilters>, 'options'>) => (
  <HistoryDateFilters {...props} options={DATE_BASIS_OPTIONS} />
);

export default TicketingHistoryFilters;
