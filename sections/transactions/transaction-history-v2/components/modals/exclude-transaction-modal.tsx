'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { FC, useEffect, useState } from 'react';
import { CATEGORY_CONFIG } from '../../config/config';
import { formatEuro } from '../../forms/format';
import { Transaction } from '../../types/types';

interface ExcludeTransactionModalProps {
  open: boolean;
  transaction: Transaction | null;
  onClose: () => void;
  onConfirm: (transaction: Transaction, reason: string) => void;
}

const ExcludeTransactionModal: FC<ExcludeTransactionModalProps> = ({ open, transaction, onClose, onConfirm }) => {
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (open) setReason('');
  }, [open, transaction?.id]);

  if (!transaction) return null;

  const buyerName = transaction.user?.name || 'Guest';
  const canSubmit = reason.trim().length > 0;

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogContent className="dark:bg-secondary mx-auto w-full md:max-w-[560px]!">
        <DialogHeader>
          <DialogTitle>Exclude from payout — {transaction.transactionId}</DialogTitle>
          <DialogDescription>
            {CATEGORY_CONFIG[transaction.category].label} · {formatEuro(transaction.amount)} · {buyerName}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-muted-foreground text-sm">This transaction will be excluded from future payout statements.</p>

          <div className="space-y-2">
            <Label htmlFor="exclusion-reason">Reason</Label>
            <Textarea
              id="exclusion-reason"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter a reason for exclusion"
              className="min-h-24"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>
            Back
          </Button>
          <Button variant="destructive" disabled={!canSubmit} onClick={() => onConfirm(transaction, reason.trim())}>
            Exclude transaction
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ExcludeTransactionModal;
