import HistoryDateFilters from '../../../history-date-filters';
import { ComponentProps } from 'react';
import { DATE_BASIS_OPTIONS, getDateBasisName } from './filters';

const LoyaltyHistoryFilters = (props: Omit<ComponentProps<typeof HistoryDateFilters>, 'options'>) => (
  <div className="space-y-2">
    <HistoryDateFilters {...props} options={DATE_BASIS_OPTIONS} />
    <p className="text-muted-foreground text-xs">
      From and To apply to <span className="text-foreground font-semibold">{getDateBasisName(props.dateBasis)}</span>.
    </p>
  </div>
);

export default LoyaltyHistoryFilters;
