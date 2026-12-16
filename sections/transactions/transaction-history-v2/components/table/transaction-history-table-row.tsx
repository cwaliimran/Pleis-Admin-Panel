'use client';

import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { TableCell, TableRow } from '@/components/ui/table';
import { Ban, Download, Eye, HandCoins, Landmark, MoreVertical, RotateCcw } from 'lucide-react';
import { FC } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { CategoryTypeCell, DocumentBadges, DocumentStatusLine, FiscalizationCell, SettlementCell } from './cell-parts';
import { formatEuro, formatPercent, getPleisFees } from '../../forms/format';
import { Transaction } from '../../types/types';
import { openOnRowClick } from '../../../row-click';

interface TransactionHistoryTableRowProps {
  item: Transaction;
  onView: (item: Transaction) => void;
  onDownloadDocuments: (item: Transaction) => void;
  selected: boolean;
  onToggleSelected: () => void;
  onExclude: (item: Transaction) => void;
  onRefund: (item: Transaction) => void;
  onChargeback: (item: Transaction) => void;
  onMarkRefunded: (item: Transaction) => void;
  isOrganizer?: boolean;
}

/**
 * Whether the row menu offers "Refund via Monri" (prototype v12.8 refundState).
 * A quick check on the row; the dialog asks the server for the full answer.
 * The rules are listed in backend refunds/REFUND_RULES_REFERENCE.txt.
 */
const canRefund = (item: Transaction, isOrganizer: boolean): boolean => {
  const type = item.transactionType || '';
  if (item.linkedEntryId || /_refund$/.test(type)) return false;
  if (['reservation_cancel_penalty', 'reservation_commission', 'balance_carry'].includes(type) || item.category === 'loyalty') return false;
  if (item.paymentChannel === 'offapp') return false;
  if (!['completed', 'partially_refunded'].includes(item.status)) return false;
  if ((item.detail.refund?.pendingAmount ?? 0) > 0) return false;
  if ((item.category === 'subscriptions' || item.category === 'ticketing') && isOrganizer) return false;
  // Subscription payments never enter a payout, so EXCLUDED does not block their refund.
  if (item.settlementStatus === 'EXCLUDED' && item.category !== 'subscriptions') return false;
  return true;
};

/**
 * Whether an off-app payment (paid at the venue) can be marked refunded: the
 * whole order, once, by the organizer or the superadmin. The server checks again.
 */
const canMarkRefunded = (item: Transaction): boolean =>
  item.paymentChannel === 'offapp' &&
  !item.linkedEntryId &&
  /_purchase$/.test(item.transactionType || '') &&
  item.category === 'ordering' &&
  item.status === 'completed';

const TransactionHistoryTableRow: FC<TransactionHistoryTableRowProps> = ({
  item,
  onView,
  onDownloadDocuments,
  selected,
  onToggleSelected,
  onExclude,
  onRefund,
  onChargeback,
  onMarkRefunded,
  isOrganizer = false,
}) => {
  const { moneySplit, fiscalization } = item.detail;
  const refundable = canRefund(item, isOrganizer);
  const offApp = item.paymentChannel === 'offapp';

  return (
    <TableRow className="hover:bg-muted/50 cursor-pointer" onClick={openOnRowClick(() => onView(item))} data-state={selected ? 'selected' : undefined}>
      <TableCell className="w-10 text-center">
        <Checkbox checked={selected} onCheckedChange={onToggleSelected} aria-label={`Select transaction ${item.transactionId}`} />
      </TableCell>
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
          {item.penaltyAmount != null && <p>Cancel penalty {formatEuro(item.penaltyAmount)}</p>}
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
        <DocumentStatusLine status={item.documentStatus} />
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
            <DropdownMenuContent align="end" className="dark:bg-secondary">
              <DropdownMenuItem onClick={() => onView(item)}>
                <Eye />
                View details
              </DropdownMenuItem>
              <DropdownMenuItem disabled={!fiscalization.documents.length} onClick={() => onDownloadDocuments(item)}>
                <Download />
                Download documents
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {offApp ? (
                <DropdownMenuItem disabled={!canMarkRefunded(item)} onClick={() => onMarkRefunded(item)}>
                  <HandCoins />
                  Mark as refunded
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem disabled={!refundable} onClick={() => onRefund(item)}>
                  <RotateCcw />
                  Refund via Monri
                </DropdownMenuItem>
              )}
              {!isOrganizer && (
                <>
                  <DropdownMenuItem disabled={!refundable} onClick={() => onChargeback(item)}>
                    <Landmark />
                    Record chargeback
                  </DropdownMenuItem>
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
