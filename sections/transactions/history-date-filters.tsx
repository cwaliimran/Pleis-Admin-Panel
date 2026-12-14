'use client';

import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FC } from 'react';
import DateField from './date-field';

interface HistoryDateFiltersProps {
  options: { value: string; label: string }[];
  dateBasis: string;
  onDateBasisChange: (value: string) => void;
  fromDate: string;
  toDate: string;
  onDateRangeChange: (from: string, to: string) => void;
}

const HistoryDateFilters: FC<HistoryDateFiltersProps> = ({ options, dateBasis, onDateBasisChange, fromDate, toDate, onDateRangeChange }) => (
  <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
    <div className="w-full space-y-1.5 sm:w-80">
      <Label htmlFor="history-date-basis" className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
        Date basis
      </Label>
      <Select value={dateBasis} onValueChange={onDateBasisChange}>
        <SelectTrigger id="history-date-basis" className="w-full cursor-pointer">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" align="start" className="dark:bg-secondary min-w-(--radix-select-trigger-width)">
          {options.map(({ value, label }) => (
            <SelectItem key={value} value={value} className="cursor-pointer dark:focus:bg-white/10">
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>

    <DateField includeTime className="sm:w-60" label="From" value={fromDate} onChange={(value) => onDateRangeChange(value, toDate)} />
    <DateField includeTime className="sm:w-60" label="To" value={toDate} onChange={(value) => onDateRangeChange(fromDate, value)} />
    {fromDate && toDate && fromDate > toDate && (
      <p role="alert" className="text-destructive basis-full text-xs">
        From must be on or before To.
      </p>
    )}
  </div>
);

export default HistoryDateFilters;
