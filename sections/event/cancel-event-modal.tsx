'use client';

/**
 * Cancel event (Monri v1.9 §6.10; plan 02-refunds §2.4): every paid ticket
 * purchase gets its ticket price back (cause organizer, the organizer pays the
 * processing fee of the refunds); the service fee is never refunded. The
 * refunds run in the background after the event is cancelled.
 */
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useCancelEventMutation, useGetEventCancelPreviewQuery } from '@/store/Reducer/events';
import { refusalMessage } from '@/sections/transactions/transaction-history-v2/components/modals/refund-messages';
import { showError, showSuccess } from '@/utils/toast';
import { Loader2 } from 'lucide-react';
import { FC, useEffect, useState } from 'react';

interface EventCancelPreview {
  enabled: boolean;
  event: {
    id: string;
    title: string;
    status: string;
    cancellation: { cancelledAt: string; refundsDoneAt: string | null; summary: Record<string, number> | null } | null;
  };
  purchases: number;
  totalCents: number;
  processingFeeCents: number;
  serviceFeeKeptCents: number;
  blocked: { orderId: string; code: string }[];
  skipped: { orderId: string; code: string }[];
  started: number;
  alreadyRefunded: number;
  freeTickets: number;
}

const eur = (cents: number) => new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' }).format((cents || 0) / 100);

interface CancelEventModalProps {
  open: boolean;
  eventId: string;
  onClose: () => void;
}

const CancelEventModal: FC<CancelEventModalProps> = ({ open, eventId, onClose }) => {
  const { data, isFetching, isError } = useGetEventCancelPreviewQuery({ id: eventId }, { skip: !open || !eventId, refetchOnMountOrArgChange: true });
  const [cancelEvent, { isLoading }] = useCancelEventMutation();
  const [reason, setReason] = useState('');
  const preview = data as EventCancelPreview | undefined;

  useEffect(() => {
    if (open) setReason('');
  }, [open]);

  const cancelled = preview?.event.status === 'cancelled';
  const summary = preview?.event.cancellation?.summary;

  const handleConfirm = async () => {
    try {
      await cancelEvent({ id: eventId, reason: reason.trim() }).unwrap();
      showSuccess(
        preview?.purchases
          ? `Event cancelled. ${preview.purchases} ticket purchase(s) are being refunded.`
          : 'Event cancelled.',
      );
      onClose();
    } catch (error) {
      const e = error as { data?: { data?: { code?: string }; message?: string } };
      showError(refusalMessage(e?.data?.data?.code || e?.data?.message));
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && !isLoading && onClose()}>
      <DialogContent className="dark:bg-secondary mx-auto w-full md:max-w-[560px]!">
        <DialogHeader>
          <DialogTitle>{cancelled ? 'Event cancelled' : 'Cancel this event?'}</DialogTitle>
          <DialogDescription>{preview?.event.title || ''}</DialogDescription>
        </DialogHeader>

        {isFetching && !preview && <p className="text-muted-foreground py-4 text-center text-sm">Loading…</p>}
        {isError && <p className="py-4 text-center text-sm text-red-600">Could not load the event.</p>}

        {preview && !cancelled && (
          <div className="space-y-3 text-sm">
            {!preview.enabled && (
              <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-900 dark:bg-amber-950 dark:text-amber-100">
                {refusalMessage('event_cancel_refunds_disabled')}
              </div>
            )}
            {preview.purchases > 0 ? (
              <p>
                {preview.purchases} ticket purchase{preview.purchases === 1 ? ' is' : 's are'} refunded, {eur(preview.totalCents)} in total; the
                service fee is not refunded. You pay the processing fee of the refunds, {eur(preview.processingFeeCents)}.
              </p>
            ) : (
              <p>No paid ticket purchases to refund.</p>
            )}
            {preview.freeTickets > 0 && <p>{preview.freeTickets} free or unpaid ticket(s) are cancelled.</p>}
            {preview.blocked.length > 0 && (
              <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-900 dark:bg-amber-950 dark:text-amber-100">
                {preview.blocked.length} purchase(s) cannot be refunded yet: {refusalMessage(preview.blocked[0].code)}
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="cancel-event-reason">Reason (optional)</Label>
              <Textarea id="cancel-event-reason" value={reason} onChange={(e) => setReason(e.target.value)} className="min-h-20" />
            </div>
            <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-900 dark:bg-amber-950 dark:text-amber-100">
              Cancelling an event cannot be undone.
            </div>
          </div>
        )}

        {preview && cancelled && (
          <div className="space-y-2 text-sm">
            <p>
              Cancelled{preview.event.cancellation?.cancelledAt ? ` on ${new Date(preview.event.cancellation.cancelledAt).toLocaleString('en-GB')}` : ''}.
            </p>
            {summary ? (
              <p>
                Refunds: {summary.approved || 0} approved, {summary.pending || 0} pending at Monri, {summary.declined || 0} declined
                {summary.blocked ? `, ${summary.blocked} waiting` : ''}
                {summary.failed ? `, ${summary.failed} to retry` : ''}. {summary.freeTicketsCancelled || 0} free ticket(s) cancelled.
              </p>
            ) : (
              <p>Refunds are being started…</p>
            )}
            {preview.event.cancellation?.refundsDoneAt ? <p>Every paid purchase has its refund started.</p> : null}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" disabled={isLoading} onClick={onClose}>
            Back
          </Button>
          {preview && !cancelled && (
            <Button variant="destructive" disabled={isLoading || !preview.enabled} onClick={handleConfirm}>
              {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              Yes, cancel event
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CancelEventModal;
