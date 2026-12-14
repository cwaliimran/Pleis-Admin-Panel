'use client';

import { TableCell, TableRow } from '@/components/ui/table';
import { Eye } from 'lucide-react';
import { FC } from 'react';
import { CHANGED_VIA_LABELS, TIMING_LABELS } from '../../config/config';
import { formatEuro } from '../../forms/format';
import { Order } from '../../types/types';
import { FulfilmentCell, PaymentCell, SettlementCell } from './cell-parts';
import { openOnRowClick } from '../../../row-click';

interface OrderingHistoryTableRowProps {
  item: Order;
  onView: (item: Order) => void;
}

const OrderingHistoryTableRow: FC<OrderingHistoryTableRowProps> = ({ item, onView }) => (
  <TableRow onClick={openOnRowClick(() => onView(item))} className="h-14 w-full cursor-pointer transition-colors hover:bg-[#f5f5f5] dark:hover:bg-[#272727]/50">
    <TableCell className="text-left">
      <p className="font-mono text-xs font-semibold">{item.orderReference}</p>
      <p className="text-xs text-gray-500 dark:text-gray-400">{item.stateLabel}</p>
    </TableCell>

    <TableCell className="text-left">
      <p className="font-medium">{item.organization}</p>
      <p className="text-xs text-gray-500 dark:text-gray-400">{item.locationLabel}</p>
    </TableCell>

    <TableCell className="text-left">{item.roundLabel}</TableCell>

    <TableCell className="text-left">{item.itemCount}</TableCell>

    <TableCell className="text-left">{TIMING_LABELS[item.paymentType]}</TableCell>

    <TableCell className="text-left">
      <p className="font-medium">{formatEuro(item.total)}</p>
      {item.totalNote && <p className="text-xs text-gray-500 dark:text-gray-400">{item.totalNote}</p>}
    </TableCell>

    <TableCell className="max-w-72 text-left whitespace-normal">
      <FulfilmentCell fulfilment={item.fulfilment} cancelReason={item.cancelReason} customerNotified={item.customerNotified} />
    </TableCell>

    <TableCell className="text-left">
      <PaymentCell payment={item.payment} />
    </TableCell>

    <TableCell className="text-left">
      <p className="font-medium">{item.handledBy}</p>
      <p className="text-xs text-gray-500 dark:text-gray-400">{CHANGED_VIA_LABELS[item.handledVia]}</p>
    </TableCell>

    <TableCell className="text-left">
      <SettlementCell status={item.settlementStatus} track={item.settlementTrack} />
    </TableCell>

    <TableCell className="text-left">{item.createdAt}</TableCell>

    <TableCell>
      <div className="flex items-center justify-center">
        <button
          title="View details"
          type="button"
          onClick={() => onView(item)}
          className="cursor-pointer rounded-full border border-gray-200 p-1.5 transition hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
        >
          <Eye className="h-4 w-4 text-gray-700 dark:text-gray-200" />
        </button>
      </div>
    </TableCell>
  </TableRow>
);

export default OrderingHistoryTableRow;
