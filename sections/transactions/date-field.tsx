'use client';

import Time24hInput from '@/components/common/time-24h-input';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';
import { CalendarIcon, ChevronDown } from 'lucide-react';
import { useId, useState } from 'react';

interface DateFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  includeTime?: boolean;
  className?: string;
  labelClassName?: string;
}

const DateField = ({
  label,
  value,
  onChange,
  includeTime = false,
  className,
  labelClassName = 'text-muted-foreground text-xs font-semibold tracking-wide uppercase',
}: DateFieldProps) => {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [day, time = '00:00'] = value.split('T');
  const selected = day ? parseISO(day) : undefined;
  const displayFormat = includeTime ? 'dd/MM/yyyy, hh:mm a' : 'dd/MM/yyyy';
  const placeholder = includeTime ? 'Select date and time' : 'Select date';

  const handleSelect = (date: Date | undefined) => {
    const selectedDay = date ? format(date, 'yyyy-MM-dd') : '';
    onChange(selectedDay && includeTime ? `${selectedDay}T${time}` : selectedDay);
    if (!includeTime) setOpen(false);
  };

  return (
    <div className={cn('w-full min-w-0 space-y-1.5', className)}>
      <Label id={id} className={labelClassName}>
        {label}
      </Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button type="button" variant="outline" aria-labelledby={`${id} ${id}-value`} className="h-9 w-full justify-between font-normal">
            <span id={`${id}-value`} className="truncate">
              {value ? format(parseISO(value), displayFormat) : placeholder}
            </span>
            <span className="text-muted-foreground flex shrink-0 items-center gap-2">
              <CalendarIcon className="size-3.5" />
              <ChevronDown className="size-3" />
            </span>
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="dark:bg-secondary w-[min(19rem,var(--radix-popover-content-available-width))] p-0">
          <Calendar
            className="w-full"
            classNames={{ root: 'w-full', month_grid: 'w-full table-fixed border-collapse' }}
            mode="single"
            selected={selected}
            defaultMonth={selected}
            onSelect={handleSelect}
          />
          {includeTime && (
            <div className="flex items-center gap-2 border-t p-3">
              <span className="text-muted-foreground shrink-0 text-xs">Time (24-hour)</span>
              <Time24hInput
                className="ml-auto w-16 shrink-0 px-2 tabular-nums"
                title={`${label} time`}
                value={selected ? time : ''}
                disabled={!selected}
                onChange={(nextTime) => {
                  if (day) onChange(`${day}T${nextTime || '00:00'}`);
                }}
              />
              <Button type="button" variant="ghost" size="sm" className="shrink-0 px-2" disabled={!selected} onClick={() => onChange('')}>
                Clear
              </Button>
            </div>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default DateField;
