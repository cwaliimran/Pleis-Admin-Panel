import HistoryDateFilters from '../../../history-date-filters';
import { ComponentProps } from 'react';
import { DATE_BASIS_OPTIONS } from './filters';

const ReservationHistoryFilters = (props: Omit<ComponentProps<typeof HistoryDateFilters>, 'options'>) => (
  <HistoryDateFilters {...props} options={DATE_BASIS_OPTIONS} />
);

export default ReservationHistoryFilters;
