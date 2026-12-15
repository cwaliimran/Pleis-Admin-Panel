'use client';

/**
 * Refunds outside the app: the guest paid at the venue (cash, the venue's card
 * terminal, other) and the organizer gave the money back there. Marking the row
 * refunded records it in Pleis: whole amount only, no Monri call. The commission
 * on the sale comes back, the order becomes refunded, and the points, bonuses,
 * challenges, rewards and tier the order earned are taken back.
 */
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useMarkOffAppRefundedMutation, usePreviewOffAppRefundMutation } from '@/store/Reducer/loyalty-transactions-api';
import { showError, showSuccess } from '@/utils/toast';
import { FC, useEffect, useState } from 'react';
import { formatEuro } from '../../forms/format';
import { Transaction } from '../../types/types';
import { refusalMessage } from './refund-messages';

const newKey = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

interface OffAppPreview {
  refused: { code: string } | null;
  amounts: { paidAtVenueCents: number; commissionReturnedCents: number; paymentMethod: string | null; billed: boolean } | null;
}

interface MarkOffAppRefundedModalProps {
  open: boolean;
  transaction: Transaction | null;
  isAdmin: boolean;
  onClose: () => void;
  onDone: () => void;
}

const MarkOffAppRefundedModal: FC<MarkOffAppRefundedModalProps> = ({ open, transaction, isAdmin, onClose, onDone }) => {
  const [note, setNote] = useState('');
  const [key, setKey] = useState(newKey);
  const [preview, setPreview] = useState<OffAppPreview | null>(null);
  const [loadPreview, { isLoading: previewing }] = usePreviewOffAppRefundMutation();
  const [markRefunded, { isLoading }] = useMarkOffAppRefundedMutation();
  const originalEntryId = transaction ? transaction.ledgerEntryId || transaction.id : '';

  useEffect(() => {
    if (!open || !originalEntryId) return;
    setNote('');
    setKey(newKey());
    setPreview(null);
    loadPreview({ isAdmin, originalEntryId })
      .unwrap()
      .then((data) => setPreview(data as OffAppPreview))
      .catch(() => setPreview({ refused: { code: 'original_not_found' }, amounts: null }));
  }, [open, originalEntryId, isAdmin, loadPreview]);

  if (!transaction) return null;
  const amountCents = preview?.amounts?.paidAtVenueCents ?? Math.round((transaction.amount || 0) * 100);
  const refused = preview?.refused?.code || null;

  const handleConfirm = async () => {
    try {
      const res = (await markRefunded({ isAdmin, originalEntryId, note: note.trim(), idempotencyKey: key }).unwrap()) as {
        attempt?: { refundNumber?: string };
      };
      showSuccess(`Marked as refunded${res?.attempt?.refundNumber ? ` · ${res.attempt.refundNumber}` : ''}`);
      onDone();
      onClose();
    } catch (error) {
      const e = error as { data?: { data?: { code?: string }; message?: string } };
      showError(refusalMessage(e?.data?.data?.code || e?.data?.message));
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && !isLoading && onClose()}>
      <DialogContent className="dark:bg-secondary mx-auto w-full md:max-w-[520px]!">
        <DialogHeader>
          <DialogTitle>Mark as refunded · {transaction.transactionId}</DialogTitle>
          <DialogDescription>
            {transaction.user?.name || 'Guest'} · {transaction.organization || '—'} · {transaction.paymentMethod || 'Paid at the venue'}
          </DialogDescription>
        </DialogHeader>

        {refused ? (
          <div className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-900 dark:bg-red-950 dark:text-red-100">
            {refusalMessage(refused)}
          </div>
        ) : (
          <div className="space-y-1 rounded-lg border p-3 text-sm">
            <div className="flex justify-between">
              <span>Refunded to the guest at the venue</span>
              <span className="font-medium tabular-nums">{formatEuro(amountCents / 100)}</span>
            </div>
            <div className="text-muted-foreground flex justify-between">
              <span>Commission returned</span>
              <span className="tabular-nums">{formatEuro((preview?.amounts?.commissionReturnedCents ?? 0) / 100)}</span>
            </div>
            <div className="text-muted-foreground flex justify-between">
              <span>Points and rewards of this order</span>
              <span>Taken back</span>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="offapp-refund-note">Note (optional)</Label>
          <Textarea id="offapp-refund-note" value={note} onChange={(e) => setNote(e.target.value)} className="min-h-20" />
        </div>
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">
          Pleis sends no money: confirm only after the guest got it back at the venue. This cannot be undone.
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" disabled={isLoading} onClick={onClose}>
            Back
          </Button>
          <Button variant="destructive" disabled={isLoading || previewing || !preview || Boolean(refused)} onClick={handleConfirm}>
            {isLoading ? 'Saving…' : `Mark ${formatEuro(amountCents / 100)} as refunded`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default MarkOffAppRefundedModal;
