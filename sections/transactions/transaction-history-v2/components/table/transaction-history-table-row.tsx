'use client';

import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { TableCell, TableRow } from '@/components/ui/table';
import { Ban, Download, Eye, MoreVertical } from 'lucide-react';
import { FC } from 'react';
import { CategoryTypeCell, DocumentBadges, FiscalizationCell, SettlementCell } from './cell-parts';
import { formatEuro, formatPercent, getPleisFees } from '../../forms/format';
import { Transaction } from '../../types/types';

interface TransactionHistoryTableRowProps {
  item: Transaction;
  onView: (item: Transaction) => void;
  onDownloadDocuments: (item: Transaction) => void;
  onExclude: (item: Transaction) => void;
  isOrganizer?: boolean;
}

const TransactionHistoryTableRow: FC<TransactionHistoryTableRowProps> = ({ item, onView, onDownloadDocuments, onExclude, isOrganizer = false }) => {
  const { moneySplit, fiscalization } = item.detail;

  return (
    <TableRow className="hover:bg-muted/50">
      <TableCell className="max-w-52 [overflow-wrap:anywhere] whitespace-normal">
        <span className="font-medium">{item.user?.name || 'Guest'}</span>
      </TableCell>

      <TableCell className="max-w-52 [overflow-wrap:anywhere] whitespace-normal">{item.organization || '—'}</TableCell>

      <TableCell className="max-w-44 [overflow-wrap:anywhere] whitespace-normal">
        <span className="font-mono text-xs">{item.transactionId}</span>
      </TableCell>

      <TableCell>
        <CategoryTypeCell category={item.category} status={item.status} />
      </TableCell>

      <TableCell className="text-muted-foreground max-w-72 [overflow-wrap:anywhere] whitespace-normal">
        {item.description || item.subtype?.replaceAll('_', ' ') || '—'}
      </TableCell>

      <TableCell className="max-w-44 whitespace-normal">
        <p className="font-medium tabular-nums">{formatEuro(item.amount)}</p>
        {item.amountNote && <p className="text-muted-foreground mt-1 text-xs">{item.amountNote}</p>}
      </TableCell>

      <TableCell className="max-w-56 whitespace-normal">
        <p className="font-medium tabular-nums">{formatEuro(isOrganizer ? item.commissionAmount : getPleisFees(moneySplit))}</p>
        <div className="text-muted-foreground mt-1 space-y-0.5 text-xs tabular-nums">
          {item.commissionAmount != null && !isOrganizer && (
            <p>
              Commission {formatEuro(item.commissionAmount)}
              {item.commissionRate != null && ` · ${formatPercent(item.commissionRate)}`}
            </p>
          )}
          {isOrganizer && item.commissionRate != null && <p>{formatPercent(item.commissionRate)}</p>}
          {!isOrganizer && moneySplit.processingFeeAmount != null && (
            <p>
              Processing {formatEuro(moneySplit.processingFeeAmount)}
              {moneySplit.processingFeeRate != null && ` · ${formatPercent(moneySplit.processingFeeRate)}`}
            </p>
          )}
          {!isOrganizer && moneySplit.serviceFeeAmount != null && <p>Service fee {formatEuro(moneySplit.serviceFeeAmount)}</p>}
        </div>
      </TableCell>

      <TableCell className="tabular-nums">{formatEuro(item.organizerNet)}</TableCell>

      {!isOrganizer && (
        <TableCell className="max-w-44 whitespace-normal tabular-nums">
          <p className="font-medium">{formatEuro(item.pleisNet)}</p>
          {item.pleisNetNote && <p className="text-muted-foreground text-xs">{item.pleisNetNote}</p>}
        </TableCell>
      )}

      <TableCell className="max-w-48 whitespace-normal">
        <p className="break-words">{item.paymentMethod || '—'}</p>
        {item.paymentSubNote && <p className="text-muted-foreground text-xs break-words">{item.paymentSubNote}</p>}
      </TableCell>

      <TableCell className="max-w-72 whitespace-normal">
        <SettlementCell status={item.settlementStatus} note={item.settlementNote} />
      </TableCell>

      <TableCell>
        <FiscalizationCell status={item.fiscalizationStatus} />
      </TableCell>

      <TableCell className="max-w-44 whitespace-normal">
        <DocumentBadges documents={item.documents} />
      </TableCell>

      <TableCell className="tabular-nums">{item.capturedAt || '—'}</TableCell>

      <TableCell>
        <div className="flex items-center justify-center gap-1">
          <button
            aria-label={`View transaction ${item.transactionId}`}
            title="View details"
            type="button"
            onClick={() => onView(item)}
            className="cursor-pointer rounded-md bg-gray-100 p-1.5 transition hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700"
          >
            <Eye className="h-4 w-4 text-gray-700 dark:text-gray-200" />
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="ghost" size="icon" className="size-8" aria-label={`Actions for transaction ${item.transactionId}`}>
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onView(item)}>
                <Eye />
                View details
              </DropdownMenuItem>
              <DropdownMenuItem disabled={!fiscalization.documents.length} onClick={() => onDownloadDocuments(item)}>
                <Download />
                Download documents
              </DropdownMenuItem>
              {!isOrganizer && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" disabled={item.settlementStatus === 'EXCLUDED'} onClick={() => onExclude(item)}>
                    <Ban />
                    Exclude from payout
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </TableCell>
    </TableRow>
  );
};

export default TransactionHistoryTableRow;
