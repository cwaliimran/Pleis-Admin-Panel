'use client';

import { TableCell, TableRow } from '@/components/ui/table';
import { Eye } from 'lucide-react';
import { FC } from 'react';
import { formatEuro } from '../../forms/format';
import { Ticket } from '../../types/types';
import { SettlementCell, StatusCell, TicketTypeCell } from './cell-parts';
import { openOnRowClick } from '../../../row-click';

interface TicketingHistoryTableRowProps {
  item: Ticket;
  onView: (item: Ticket) => void;
}

const TicketingHistoryTableRow: FC<TicketingHistoryTableRowProps> = ({ item, onView }) => (
  <TableRow onClick={openOnRowClick(() => onView(item))} className="h-14 cursor-pointer transition-colors hover:bg-[#f5f5f5] dark:hover:bg-[#272727]/50">
    <TableCell className="text-left">
      <p className="font-medium">{item.ticketId}</p>
      <p className="text-muted-foreground text-xs">{item.billkoItemCode || '—'}</p>
    </TableCell>

    <TableCell className="text-left">
      <p className="font-medium">{item.eventName}</p>
      <p className="text-muted-foreground text-xs">{item.eventScheduleNote}</p>
    </TableCell>

    <TableCell className="text-left">
      <TicketTypeCell
        ticketTypeLabel={item.detail.ticket.type}
        usageNote={item.usageNote}
        resaleProtection={item.resaleProtection}
        holderDataMissing={item.holderDataMissing}
      />
    </TableCell>

    <TableCell className="text-left">
      <p>{item.action}</p>
      {item.actionNote && <p className="text-muted-foreground text-xs">{item.actionNote}</p>}
    </TableCell>

    <TableCell className="text-left">
      <StatusCell status={item.status} />
    </TableCell>

    <TableCell className="text-left">
      <p className="font-medium">{item.owner.name}</p>
      <p className="text-muted-foreground text-xs">{item.ownerNote}</p>
    </TableCell>

    <TableCell className="text-left">
      {item.pricePaid === null ? <span className="text-gray-400">— gift</span> : <p className="font-medium">{formatEuro(item.pricePaid)}</p>}
      {item.basePrice !== undefined && item.basePrice !== item.pricePaid && (
        <p className="text-muted-foreground text-xs">base {formatEuro(item.basePrice)}</p>
      )}
    </TableCell>

    <TableCell className="text-left">
      <p className="font-medium">{item.scanCount}</p>
      {item.scanNote && <p className="text-muted-foreground text-xs">{item.scanNote}</p>}
    </TableCell>

    <TableCell className="text-left">
      <SettlementCell status={item.settlementStatus} />
    </TableCell>

    <TableCell className="text-left">{item.createdAt}</TableCell>

    <TableCell>
      <div className="flex items-center justify-center">
        <button
          title="View details"
          aria-label={`View ticket ${item.ticketId}`}
          type="button"
          onClick={() => onView(item)}
          className="bg-muted/60 hover:bg-muted cursor-pointer rounded-full border p-1.5"
        >
          <Eye className="size-3.5" />
        </button>
      </div>
    </TableCell>
  </TableRow>
);

export default TicketingHistoryTableRow;
