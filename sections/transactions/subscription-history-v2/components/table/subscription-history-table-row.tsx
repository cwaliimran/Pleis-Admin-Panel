'use client';

import { TableCell, TableRow } from '@/components/ui/table';
import { FC } from 'react';
import { CARD_BRAND_CONFIG, TYPE_CONFIG } from '../../config/config';
import { formatDate, formatEuro } from '../../forms/format';
import { SubscriptionTransaction } from '../../types/types';
import { InvoiceCell, StatusCell } from './cell-parts';

interface SubscriptionHistoryTableRowProps {
  item: SubscriptionTransaction;
  showCompany: boolean;
}

const SubscriptionHistoryTableRow: FC<SubscriptionHistoryTableRowProps> = ({ item, showCompany }) => (
  <TableRow className="h-14 w-full transition-colors hover:bg-[#f5f5f5] dark:hover:bg-[#272727]/50">
    <TableCell className="text-left">{formatDate(item.date)}</TableCell>
    {showCompany && <TableCell className="text-left font-semibold">{item.company}</TableCell>}
    <TableCell className="max-w-md min-w-80 text-left whitespace-normal">{item.description}</TableCell>
    <TableCell className="text-left">{TYPE_CONFIG[item.type]?.label ?? item.type}</TableCell>
    <TableCell className="text-left">
      {item.periodStart || item.periodEnd ? `${formatDate(item.periodStart)} – ${formatDate(item.periodEnd)}` : '—'}
    </TableCell>
    <TableCell className="text-left font-semibold">{formatEuro(item.amount)}</TableCell>
    <TableCell className="text-left">
      {CARD_BRAND_CONFIG[item.cardBrand]?.label ?? item.cardBrand}
      {/^\d{4}$/.test(item.cardLast4 || '') ? ` •••• ${item.cardLast4}` : ''}
    </TableCell>
    <TableCell className="text-left">
      <StatusCell status={item.status} />
    </TableCell>
    <TableCell className="text-left">
      <InvoiceCell invoice={item.invoice} />
    </TableCell>
  </TableRow>
);

export default SubscriptionHistoryTableRow;
