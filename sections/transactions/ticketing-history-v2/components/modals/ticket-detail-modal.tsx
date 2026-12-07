'use client';

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FC } from 'react';
import { formatEuro, formatPercent } from '../../forms/format';
import { Ticket, TicketDocument } from '../../types/types';
import { DocumentCard, InfoLine, SectionHeading } from '../table/detail-parts';

interface TicketDetailModalProps {
  open: boolean;
  onClose: () => void;
  ticket: Ticket | null;
  onOpenDocument?: (document: TicketDocument, mode: 'view' | 'download') => void;
}

const getChainId = (ticketId: string): string => ticketId.replace('TCK-', 'C-');

const TicketDetailModal: FC<TicketDetailModalProps> = ({ open, onClose, ticket, onOpenDocument }) => {
  if (!ticket) return null;

  const { ticket: ticketInfo, parties, moneySplit, settlement, documents } = ticket.detail;
  const eventTime = ticket.eventScheduleNote.split(' · ')[0];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="dark:bg-secondary flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-[600px]">
        <DialogHeader className="shrink-0 border-b px-4 py-4 pr-14 text-left">
          <DialogTitle className="text-base">Ticket {ticket.ticketId}</DialogTitle>
          <DialogDescription className="text-xs">
            {ticket.eventName} · {eventTime}
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 divide-y overflow-y-auto px-4 pb-5 [&>section]:py-4">
          <section>
            <SectionHeading title="Ticket" />
            <InfoLine label="Type" value={ticketInfo.type} />
            <InfoLine label="Action / status" value={`${ticket.action} · ${ticket.status}`} />
            <InfoLine label="Source" value={ticket.source} />
            <InfoLine label="Chain" value={`${getChainId(ticket.ticketId)} · ${ticket.isLatestState ? 'latest state' : 'superseded'}`} />
            <InfoLine label="Repeatable" value={ticketInfo.repeatable ? 'Yes' : 'No'} />
            <InfoLine label="Resale protection" value={ticketInfo.resaleProtection} />
            <InfoLine label="Billko item code" value={ticket.billkoItemCode} />
            {ticketInfo.fastTrack && <InfoLine label="Fast track" value="Yes" />}
            {ticketInfo.usageNote && <InfoLine label="Usage" value={ticketInfo.usageNote} />}
          </section>

          <section>
            <SectionHeading title="Ownership" />
            <InfoLine label="Current owner" value={parties.currentOwner.name} />
            <InfoLine label="Original buyer" value={parties.originalBuyer.name} />
            <InfoLine label="Ownership changed" value={ticket.ownershipChanged ? 'Yes' : 'No'} />
          </section>

          <section>
            <SectionHeading title="Money" />
            <InfoLine label="Price paid" value={formatEuro(moneySplit.pricePaid)} />
            <InfoLine label="Base price" value={formatEuro(moneySplit.basePrice)} />
            {moneySplit.transferFee !== undefined && <InfoLine label="Transfer fee" value={formatEuro(moneySplit.transferFee)} />}
            {moneySplit.fastTrackFee !== undefined && <InfoLine label="Fast track fee" value={formatEuro(moneySplit.fastTrackFee)} />}
            {moneySplit.serviceFee !== undefined && <InfoLine label="Service fee" value={formatEuro(moneySplit.serviceFee)} />}
            {moneySplit.taxRate !== undefined && <InfoLine label="Tax" value={`${moneySplit.taxRate}% · ${moneySplit.taxLabel}`} />}
            {moneySplit.commissionRate !== undefined && <InfoLine label="Commission rate" value={formatPercent(moneySplit.commissionRate)} />}
          </section>

          <section>
            <SectionHeading title="Scans" />
            <InfoLine label="Scan count" value={ticket.scanCount} />
            <InfoLine label="Last scan" value={ticket.scanCount === 0 ? 'Never scanned' : ticket.scanNote} />
          </section>

          <section>
            <SectionHeading title="Settlement & documents" />
            <InfoLine label="Settlement" value={settlement.status || '—'} />
            <InfoLine label="Transaction" value={ticket.linkedTransactionId} />

            {documents.length > 0 && (
              <div className="mt-1 space-y-2">
                {documents.map((document, idx) => (
                  <DocumentCard
                    key={`${document.code}-${idx}`}
                    document={document}
                    onView={() => onOpenDocument?.(document, 'view')}
                    onDownload={() => onOpenDocument?.(document, 'download')}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TicketDetailModal;
