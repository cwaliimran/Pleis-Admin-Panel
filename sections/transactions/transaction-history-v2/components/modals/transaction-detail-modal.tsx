'use client';

import CustomBadge from '@/components/ui/custom-badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FC, useRef } from 'react';
import { CATEGORY_CONFIG } from '../../config/config';
import { formatEuro, formatPercent, formatSignedEuro } from '../../forms/format';
import { formatZagreb } from '../../forms/fromLedger';
import { FinalSplit, ReservationCommission, Transaction, TransactionDocument } from '../../types/types';
import { FiscalizationCell, SettlementCell } from '../table/cell-parts';
import { DetailSection, InfoLine, PaymentAttemptRow } from '../table/detail-parts';
import TransactionDocuments from '../table/transaction-documents';
import { CostRowSection, OrderSection, RefundRows, ReservationSection, ReverseSection } from './transaction-content';

interface TransactionDetailModalProps {
  open: boolean;
  onClose: () => void;
  transaction: Transaction | null;
  isOrganizer: boolean;
  showDocuments: boolean;
  onOpenDocument: (document: TransactionDocument, mode: 'view' | 'download') => void;
  /** Authenticated fetch against the API base (documents list, resend). */
  apiFetch: (path: string, init?: RequestInit) => Promise<Response>;
}

// Reservation prepayment: the commission is its own row at check-in or no-show.
const reservationCommissionText = (rc: ReservationCommission): string => {
  const limits = [rc.floor ? `min ${formatEuro(rc.floor)}` : null, rc.cap ? `max ${formatEuro(rc.cap)}` : null];
  if (rc.state === 'not_charged') {
    return [formatEuro(0), 'not charged', rc.status === 'cancelled' || rc.status === 'rejected' ? rc.status : 'refunded'].join(' · ');
  }
  const when =
    rc.state === 'charged'
      ? ['charged', rc.chargedOn?.toLowerCase(), formatZagreb(rc.chargedAt)].filter(Boolean).join(' ')
      : 'pending check-in or no-show';
  return [formatEuro(rc.amount), rc.rate != null && formatPercent(rc.rate), ...limits, when].filter(Boolean).join(' · ');
};

const COMMISSION_STATE: Record<ReservationCommission['state'], string> = {
  pending: 'pending check-in or no-show',
  charged: 'charged',
  not_charged: 'not charged',
};

// Reservation payment: every row of the reservation added up (Q&A-6).
const FinalSplitSection: FC<{ split: FinalSplit; isOrganizer: boolean }> = ({ split, isOrganizer }) => (
  <DetailSection title="Final split">
    <InfoLine label="Paid by guest" value={formatEuro(split.paidByGuest)} />
    {!!split.refundedToGuest && <InfoLine label="Refunded to guest" value={formatSignedEuro(split.refundedToGuest)} />}
    {!!split.cancelFee && <InfoLine label="Cancel fee · kept from the guest" value={formatEuro(split.cancelFee)} />}
    {!!split.processingFee && <InfoLine label="Processing fee · organizer" value={formatEuro(split.processingFee)} />}
    <InfoLine
      label="Commission"
      value={[formatEuro(split.commission), split.commissionState && COMMISSION_STATE[split.commissionState]].filter(Boolean).join(' · ')}
    />
    {!!split.penalty && <InfoLine label="Cancel penalty · organizer" value={formatEuro(split.penalty)} />}
    {split.declinedRefunds.map((refund, index) => (
      <InfoLine
        key={`declined-${index}`}
        label="Refund declined"
        value={[formatEuro(refund.amount), formatZagreb(refund.at), 'not included'].filter(Boolean).join(' · ')}
      />
    ))}
    {split.pendingRefunds.map((refund, index) => (
      <InfoLine
        key={`pending-${index}`}
        label="Refund processing"
        value={[formatEuro(refund.amount), formatZagreb(refund.at), 'not included'].filter(Boolean).join(' · ')}
      />
    ))}
    {!isOrganizer && split.pleisNet != null && <InfoLine label="Pleis net" value={formatEuro(split.pleisNet)} />}
    <InfoLine label="Organizer net" value={formatSignedEuro(split.organizerNet)} />
  </DetailSection>
);

const TransactionDetailModal: FC<TransactionDetailModalProps> = ({ open, onClose, transaction, isOrganizer, showDocuments, onOpenDocument, apiFetch }) => {
  const documentsRef = useRef<HTMLDivElement>(null);
  if (!transaction) return null;

  const { moneySplit, parties, settlement, fiscalization, paymentAttempts, refund, linkedRows, content, reverse, refunds } = transaction.detail;
  const moduleLabel = CATEGORY_CONFIG[transaction.category].label;
  // Rows already shown as refunds are not repeated under "Linked rows".
  const refundIds = new Set([...(refunds ?? []).map((row) => row.id), reverse?.reversesEntryId].filter(Boolean));
  const otherLinked = (linkedRows ?? []).filter((linked) => !refundIds.has(linked.id));
  const refundPrefix = reverse ? 'Refund · ' : '';
  const resCommission = moneySplit.reservationCommission;
  const { finalSplit } = transaction.detail;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        className="dark:bg-secondary flex max-h-[90dvh] min-w-0 flex-col gap-0 overflow-hidden p-0 sm:max-w-[760px]"
        onOpenAutoFocus={(event) => {
          if (showDocuments && documentsRef.current) {
            event.preventDefault();
            documentsRef.current.focus();
          }
        }}
      >
        <DialogHeader className="shrink-0 border-b px-5 py-4 pr-14 text-left sm:px-6 sm:pr-14">
          <DialogTitle className="[overflow-wrap:anywhere]">Transaction {transaction.transactionId}</DialogTitle>
          <DialogDescription>{[moduleLabel, transaction.capturedAt, transaction.organization].filter(Boolean).join(' · ')}</DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 divide-y overflow-y-auto px-5 sm:px-6">
          {content?.kind === 'cost' && <CostRowSection content={content} />}
          {content?.kind === 'order' && <OrderSection content={content} refund={!!reverse || transaction.status === 'refunded'} />}
          {content?.kind === 'reservation' && <ReservationSection content={content} refund={!!reverse || transaction.status === 'refunded'} />}
          <DetailSection title={transaction.event ? `${refundPrefix}Event and tickets` : content ? 'Reference' : moduleLabel}>
            {transaction.event ? (
              <>
                <InfoLine label="Event" value={transaction.event.name} />
                <InfoLine label="Venue" value={transaction.event.venue} />
                <InfoLine label="Starts" value={transaction.event.startsAt} />
                <InfoLine label="Ends" value={transaction.event.endsAt} />
                {transaction.event.tickets.map((ticket, index) => (
                  <div key={ticket.id || `${ticket.code}-${index}`} className="bg-muted/30 mt-2 rounded-lg border p-3">
                    <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                      {ticket.code} · {ticket.name}
                      <CustomBadge variant={ticket.status === 'refunded' || reverse ? 'default' : 'success'}>{reverse ? 'refunded' : ticket.status}</CustomBadge>
                    </div>
                    <InfoLine label="Price paid" value={formatEuro(ticket.price)} />
                    <InfoLine label="Service fee" value={formatEuro(ticket.serviceFee)} />
                    <InfoLine label="VAT" value={ticket.vat} />
                    <InfoLine label="Holder now" value={ticket.holder} />
                    <InfoLine label="Ownership" value={ticket.ownership} />
                    <InfoLine label="Scans" value={ticket.scans} />
                    <InfoLine label="Resale protection" value={ticket.resaleProtection} />
                  </div>
                ))}
                {transaction.event.tickets.length === 0 && <InfoLine label="Tickets" value="No ticket records found for this order" />}
              </>
            ) : (
              <InfoLine label="Description" value={transaction.description || transaction.subtype?.replaceAll('_', ' ')} />
            )}
            <InfoLine label="Reference" value={transaction.reference} />
          </DetailSection>

          <DetailSection title="Buyer and billing">
            <InfoLine label="Billing type" value={transaction.billing?.type} />
            <InfoLine
              label={transaction.billing?.type === 'Company' ? 'Company' : 'Name'}
              value={transaction.billing?.name || parties.buyer.name || transaction.user?.name || 'Guest'}
            />
            <InfoLine label="OIB" value={transaction.billing?.oib} />
            <InfoLine label="Billing contact" value={parties.buyer.subtitle || transaction.user?.email} />
            <InfoLine label="Address" value={transaction.billing?.address} />
            <InfoLine label="Language" value={transaction.billing?.language} />
            <InfoLine label="Source" value={transaction.billing?.source} />
          </DetailSection>

          <DetailSection title="Payment">
            <InfoLine label="Payment method" value={transaction.paymentMethod} />
            <InfoLine label="Card / channel" value={transaction.paymentSubNote} />
            <InfoLine label="Settlement track" value={settlement.track} />
            <InfoLine label="Captured" value={transaction.capturedAt || '—'} />
          </DetailSection>

          <DetailSection title="Money split">
            <InfoLine label="Gross" value={formatEuro(moneySplit.gross)} />
            {moneySplit.tipAmount != null && <InfoLine label="Tip" value={formatEuro(moneySplit.tipAmount)} />}
            {moneySplit.voucherAmount != null && <InfoLine label="Voucher applied" value={formatSignedEuro(-moneySplit.voucherAmount)} />}
            {moneySplit.capturedAmount != null && moneySplit.capturedAmount !== moneySplit.gross && (
              <InfoLine label="Captured" value={formatEuro(moneySplit.capturedAmount)} />
            )}
            {resCommission ? (
              <InfoLine label="Reservation commission" value={reservationCommissionText(resCommission)} />
            ) : (
              moneySplit.commissionAmount != null && (
                <InfoLine
                  label="Commission"
                  value={[formatEuro(moneySplit.commissionAmount), moneySplit.commissionRate != null && formatPercent(moneySplit.commissionRate)]
                    .filter(Boolean)
                    .join(' · ')}
                />
              )
            )}
            {moneySplit.refundProcessingFeeAmount != null && (
              <InfoLine label="Processing fee of the refund · organizer" value={formatEuro(moneySplit.refundProcessingFeeAmount)} />
            )}
            {moneySplit.cancelFeeAmount != null && (
              <InfoLine label="Cancel fee · kept from the guest" value={formatEuro(moneySplit.cancelFeeAmount)} />
            )}
            {!isOrganizer && (
              <>
                {moneySplit.processingFeeAmount != null && (
                  <InfoLine
                    label="Processing fee"
                    value={[formatEuro(moneySplit.processingFeeAmount), moneySplit.processingFeeRate != null && formatPercent(moneySplit.processingFeeRate)]
                      .filter(Boolean)
                      .join(' · ')}
                  />
                )}
                {moneySplit.serviceFeeAmount != null && <InfoLine label="Service fee" value={formatEuro(moneySplit.serviceFeeAmount)} />}
                {moneySplit.gatewayCostAmount != null && <InfoLine label="Gateway cost" value={formatSignedEuro(moneySplit.gatewayCostAmount)} />}
                {moneySplit.pleisNet != null && <InfoLine label="Pleis net" value={formatEuro(moneySplit.pleisNet)} />}
              </>
            )}
            <InfoLine label="Organizer net" value={formatEuro(moneySplit.organizerNet)} />
          </DetailSection>

          {finalSplit && <FinalSplitSection split={finalSplit} isOrganizer={isOrganizer} />}

          <DetailSection title="Parties">
            <InfoLine label="Buyer" value={[parties.buyer.name, parties.buyer.subtitle].filter(Boolean).join(' · ')} />
            {parties.organizer && (
              <InfoLine label="Organizer (seller)" value={[parties.organizer.name, parties.organizer.subtitle].filter(Boolean).join(' · ')} />
            )}
            <InfoLine label="Pleis (collector)" value={[parties.pleis.name, parties.pleis.subtitle].filter(Boolean).join(' · ')} />
          </DetailSection>

          <DetailSection title="Settlement">
            <InfoLine label="Track" value={settlement.track} />
            <InfoLine label="Status" value={<SettlementCell status={settlement.status} />} />
            <InfoLine label="Batch" value={settlement.batch} />
            <InfoLine label="Eligibility" value={settlement.eligibility} />
          </DetailSection>

          <DetailSection title="Fiscalization and documents">
            <InfoLine label="Fiscalization" value={<FiscalizationCell status={fiscalization.status} />} />
            <InfoLine label="Document status" value={fiscalization.documentStatus} />
            <div ref={documentsRef} tabIndex={-1} role="group" aria-label="Transaction documents">
              <TransactionDocuments
                entryId={transaction.ledgerEntryId || transaction.id}
                prefix={isOrganizer ? 'organizer' : 'admin'}
                apiFetch={apiFetch}
                onOpenDocument={onOpenDocument}
                fallback={fiscalization.documents}
              />
            </div>
          </DetailSection>

          {reverse && <ReverseSection reverse={reverse} isOrganizer={isOrganizer} />}

          {!reverse && content?.kind !== 'cost' && transaction.status !== 'failed' && (
            <DetailSection title="Refund">
              <InfoLine
                label="Status"
                value={
                  transaction.status === 'refunded'
                    ? 'Refunded'
                    : refund?.refundedAmount
                      ? `Refunded ${formatEuro(refund.refundedAmount)} of ${formatEuro(moneySplit.capturedAmount ?? moneySplit.gross)}`
                      : 'Not refunded'
                }
              />
              {!!refund?.pendingAmount && <InfoLine label="Pending at Monri" value={formatEuro(refund.pendingAmount)} />}
              <InfoLine label="Caused by" value={refund?.causedBy ?? undefined} />
              <InfoLine label="Reason" value={refund?.reasonCode?.replaceAll('_', ' ')} />
              <InfoLine label="Refund ID" value={refund?.number ?? undefined} />
              {!!refunds?.length && <RefundRows refunds={refunds} />}
            </DetailSection>
          )}

          {!!otherLinked.length && (
            <DetailSection title="Linked rows">
              {otherLinked.map((linked) => (
                <InfoLine
                  key={linked.id}
                  label={linked.transactionType?.replaceAll('_', ' ') || 'Row'}
                  value={[formatEuro(linked.amount), linked.organizerNet != null && `organizer ${formatSignedEuro(linked.organizerNet)}`, linked.status]
                    .filter(Boolean)
                    .join(' · ')}
                />
              ))}
            </DetailSection>
          )}

          {paymentAttempts.length > 0 && (
            <DetailSection title="Payment attempts">
              <div className="space-y-2">
                {paymentAttempts.map((attempt) => (
                  <PaymentAttemptRow key={attempt.index} attempt={attempt} />
                ))}
              </div>
            </DetailSection>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TransactionDetailModal;
