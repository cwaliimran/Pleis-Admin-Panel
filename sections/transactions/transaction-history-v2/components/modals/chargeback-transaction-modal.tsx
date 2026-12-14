'use client';

/** Record chargeback (superadmin): the guest's bank took the money back. */
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useRecordChargebackMutation } from '@/store/Reducer/loyalty-transactions-api';
import { showError, showSuccess } from '@/utils/toast';
import { FC, useEffect, useState } from 'react';
import { formatEuro } from '../../forms/format';
import { Transaction } from '../../types/types';
import { refusalMessage } from './refund-messages';

const newKey = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

interface ChargebackTransactionModalProps {
  open: boolean;
  transaction: Transaction | null;
  onClose: () => void;
  onDone: () => void;
}

const ChargebackTransactionModal: FC<ChargebackTransactionModalProps> = ({ open, transaction, onClose, onDone }) => {
  const [note, setNote] = useState('');
  const [key, setKey] = useState(newKey);
  const [recordChargeback, { isLoading }] = useRecordChargebackMutation();

  useEffect(() => {
    if (!open) return;
    setNote('');
    setKey(newKey());
  }, [open, transaction?.id]);

  if (!transaction) return null;
  const amount = (transaction.amount || 0) - (transaction.refundedAmount || 0);

  const handleConfirm = async () => {
    try {
      const res = (await recordChargeback({
        originalEntryId: transaction.ledgerEntryId || transaction.id,
        note: note.trim(),
        idempotencyKey: key,
      }).unwrap()) as { attempt?: { refundNumber?: string } };
      showSuccess(`Chargeback recorded${res?.attempt?.refundNumber ? ` · ${res.attempt.refundNumber}` : ''}`);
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
          <DialogTitle>Record chargeback · {transaction.transactionId}</DialogTitle>
          <DialogDescription>
            {transaction.user?.name || 'Guest'} · {transaction.organization || '—'} · {formatEuro(amount)}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="chargeback-note">Dispute reference or note</Label>
          <Textarea id="chargeback-note" value={note} onChange={(e) => setNote(e.target.value)} className="min-h-20" />
        </div>
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">
          A chargeback cannot be undone.
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" disabled={isLoading} onClick={onClose}>
            Back
          </Button>
          <Button variant="destructive" disabled={isLoading || !note.trim()} onClick={handleConfirm}>
            {isLoading ? 'Recording…' : `Record chargeback of ${formatEuro(amount)}`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ChargebackTransactionModal;
