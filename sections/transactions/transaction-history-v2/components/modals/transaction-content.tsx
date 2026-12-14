'use client';

import CustomBadge from '@/components/ui/custom-badge';
import { FC } from 'react';
import { formatEuro, formatSignedEuro } from '../../forms/format';
import { CostRowContent, OrderContent, RefundRow, ReservationContent, ReverseDetail } from '../../types/types';
import { DetailSection, InfoLine } from '../table/detail-parts';

/**
 * Drawer sections for what a transaction bought and how it was refunded
 * (prototype pleis_transaction_module_v12_8: contentSection, refundDetailSection).
 * A reverse row repeats the original's content under "Refund · ".
 */

const CAUSE_LABEL: Record<string, string> = {
  organizer: 'Organizer',
  guest: 'Guest',
  pleis: 'Pleis',
  bank: 'Bank (chargeback)',
};

const DELIVERY_LABEL: Record<string, string> = {
  tableDelivery: 'Table delivery',
  counterPickup: 'Counter pickup',
  toGo: 'To go',
};

const humanize = (value?: string | null) => (value ? value.replaceAll('_', ' ') : undefined);

export const OrderSection: FC<{ content: OrderContent; refund: boolean }> = ({ content, refund }) => (
  <DetailSection title={`${refund ? 'Refund · ' : ''}Order`}>
    <InfoLine label="Order" value={content.orderNumber} />
    <InfoLine label="Delivery" value={[content.delivery && (DELIVERY_LABEL[content.delivery] || content.delivery), content.table].filter(Boolean).join(' · ')} />
    <InfoLine label="Status" value={refund ? 'Refunded' : content.status} />
    <InfoLine label="Paid" value={content.paidAt} />
    {content.items.length + content.combos.length > 0 && (
      <div className="mt-2 overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-muted-foreground text-xs">
            <tr>
              <th className="px-3 py-2 text-left font-medium">Item</th>
              <th className="px-3 py-2 text-right font-medium">Qty</th>
              <th className="px-3 py-2 text-right font-medium">Unit</th>
              <th className="px-3 py-2 text-right font-medium">Line</th>
              <th className="px-3 py-2 text-left font-medium">VAT</th>
            </tr>
          </thead>
          <tbody>
            {content.items.map((item, index) => (
              <tr key={`item-${index}`} className="border-t">
                <td className="px-3 py-2">{item.name}</td>
                <td className="px-3 py-2 text-right">{item.quantity}</td>
                <td className="px-3 py-2 text-right">{formatEuro(item.unitPrice)}</td>
                <td className="px-3 py-2 text-right">{formatEuro(item.lineTotal)}</td>
                <td className="px-3 py-2">{item.vat || '—'}</td>
              </tr>
            ))}
            {content.combos.map((combo, index) => (
              <tr key={`combo-${index}`} className="border-t">
                <td className="px-3 py-2">
                  {combo.name}
                  {combo.items.length > 0 && <div className="text-muted-foreground text-xs">{combo.items.join(' · ')}</div>}
                </td>
                <td className="px-3 py-2 text-right">{combo.quantity}</td>
                <td className="px-3 py-2 text-right">—</td>
                <td className="px-3 py-2 text-right">{formatEuro(combo.lineTotal)}</td>
                <td className="px-3 py-2">—</td>
              </tr>
            ))}
            {!!content.tip && (
              <tr className="border-t">
                <td className="px-3 py-2">Napojnica (tip)</td>
                <td className="px-3 py-2 text-right">1</td>
                <td className="px-3 py-2 text-right">{formatEuro(content.tip)}</td>
                <td className="px-3 py-2 text-right">{formatEuro(content.tip)}</td>
                <td className="px-3 py-2">0 % · Tg1</td>
              </tr>
            )}
            <tr className="border-t font-semibold">
              <td className="px-3 py-2" colSpan={3}>
                Order total
              </td>
              <td className="px-3 py-2 text-right">{formatEuro(content.subtotal + (content.tip || 0))}</td>
              <td />
            </tr>
          </tbody>
        </table>
      </div>
    )}
    {!!content.voucher && <InfoLine label="Voucher applied" value={formatSignedEuro(-content.voucher)} />}
    <InfoLine label="Paid by the guest" value={formatEuro(content.total)} />
  </DetailSection>
);

export const ReservationSection: FC<{ content: ReservationContent; refund: boolean }> = ({ content, refund }) => {
  const voucher = content.voucher;
  const voucherStatus = refund ? 'CANCELLED' : voucher?.status?.toUpperCase();
  return (
    <DetailSection title={`${refund ? 'Refund · ' : ''}Reservation`}>
      <InfoLine label="Reservation" value={[content.bookingId, content.type].filter(Boolean).join(' · ')} />
      <InfoLine label="Venue" value={content.venue} />
      <InfoLine label="Arrival" value={content.arrival} />
      <InfoLine label="Guests" value={content.guests} />
      <InfoLine label="Tables" value={content.tables} />
      <InfoLine label="Occasion" value={content.occasion} />
      <InfoLine label="Guest note" value={content.notes} />
      <InfoLine label="Contact" value={content.contact} />
      <InfoLine label="Condition" value={content.prepaid ? `Minimum spend · prepaid ${formatEuro(content.prepaid)}, becomes the voucher` : undefined} />
      <InfoLine label="Status" value={refund && content.status !== 'cancelled' ? 'cancelled' : content.status} />
      <InfoLine label="Free cancellation until" value={content.freeCancellationUntil} />
      <InfoLine label="Checked in" value={content.checkedIn} />
      <InfoLine label="No-show" value={content.noShow} />
      {voucher && (
        <div className="bg-muted/30 mt-2 rounded-lg border p-3">
          <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
            Voucher <span className="font-mono">{voucher.code}</span>
            {voucherStatus && <CustomBadge variant={voucherStatus === 'ACTIVE' ? 'success' : 'default'}>{voucherStatus}</CustomBadge>}
          </div>
          <InfoLine label="Balance" value={`${formatEuro(refund ? 0 : voucher.balance)} of ${formatEuro(voucher.initial)}`} />
          <InfoLine label="Used" value={voucher.used ? formatEuro(voucher.used) : undefined} />
          <InfoLine label="VAT at sale" value="0 % · multi-purpose, VAT on the items it is spent on" />
        </div>
      )}
    </DetailSection>
  );
};

export const CostRowSection: FC<{ content: CostRowContent }> = ({ content }) => (
  <DetailSection title={content.title}>
    {content.lines.map(([label, value]) => (
      <InfoLine key={label} label={label} value={value} />
    ))}
  </DetailSection>
);

export const ReverseSection: FC<{ reverse: ReverseDetail; isOrganizer: boolean }> = ({ reverse, isOrganizer }) => (
  <DetailSection title="Refund · reverse row, never an edit of the original">
    <InfoLine
      label="Reverses"
      value={[reverse.reversesEntryId, humanize(reverse.reversesType), reverse.reversesAmount != null && formatEuro(reverse.reversesAmount), reverse.reversesStatus]
        .filter(Boolean)
        .join(' · ')}
    />
    <InfoLine label="Refund ID" value={reverse.refundNumber} />
    <InfoLine label="Status" value={reverse.status ? <CustomBadge variant={reverse.status === 'completed' ? 'success' : 'default'}>{reverse.status}</CustomBadge> : undefined} />
    <InfoLine label="Reason" value={[reverse.reason, reverse.note].filter(Boolean).join(' · ')} />
    <InfoLine label="Cause" value={reverse.cause ? CAUSE_LABEL[reverse.cause] || reverse.cause : undefined} />
    <InfoLine label="Part refunded" value={reverse.partRefunded != null ? formatEuro(reverse.partRefunded) : undefined} />
    <InfoLine
      label="Refunded to guest"
      value={reverse.refundedToGuest != null ? `${formatEuro(reverse.refundedToGuest)}${reverse.channel ? ` · via ${reverse.channel === 'monri' ? 'Monri' : reverse.channel}` : ''}` : undefined}
    />
    <InfoLine label="Voucher released" value={reverse.voucherReleased != null ? formatEuro(reverse.voucherReleased) : undefined} />
    <InfoLine label="Cancel fee · kept from the guest" value={reverse.cancelFee != null ? formatEuro(reverse.cancelFee) : undefined} />
    <InfoLine
      label="Processing fee of the refund · organizer"
      value={reverse.refundProcessingFee != null ? `${formatEuro(reverse.refundProcessingFee)} · charged to the organizer` : undefined}
    />
    <InfoLine label="Commission returned" value={reverse.commissionReturned != null ? formatEuro(reverse.commissionReturned) : undefined} />
    {!isOrganizer && (
      <InfoLine label="Gateway cost" value={reverse.gatewayCost != null ? `${formatEuro(reverse.gatewayCost)} · the Monri fee on the refund, a Pleis cost` : undefined} />
    )}
    <InfoLine label="Payout contribution" value={reverse.organizerNet != null ? `organizer net ${formatSignedEuro(reverse.organizerNet)}` : undefined} />
  </DetailSection>
);

export const RefundRows: FC<{ refunds: RefundRow[] }> = ({ refunds }) => (
  <div className="mt-2 space-y-2">
    {refunds.map((refund) => (
      <div key={refund.id} className="bg-muted/30 flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-sm">
        <div className="min-w-0">
          <div className="font-semibold [overflow-wrap:anywhere]">
            ↺ {refund.refundNumber || refund.id} · {refund.status}
          </div>
          <div className="text-muted-foreground text-xs [overflow-wrap:anywhere]">
            {[refund.reason, refund.cause && `cause ${CAUSE_LABEL[refund.cause] || refund.cause}`, refund.id].filter(Boolean).join(' · ')}
          </div>
        </div>
        <b className="text-red-600">{formatSignedEuro(refund.amount)}</b>
      </div>
    ))}
  </div>
);
