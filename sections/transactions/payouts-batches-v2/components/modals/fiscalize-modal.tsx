'use client';

import CustomBadge from '@/components/ui/custom-badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { FC } from 'react';
import { FISCAL_STATUS_CONFIG } from '../../config/config';
import { formatEuro } from '../../forms/format';
import { FiscalizeQueueItem } from '../../types/types';
import ModalShell from './modal-shell';

interface FiscalizeModalProps {
  open: boolean;
  onClose: () => void;
  queue: FiscalizeQueueItem[];
  onRunFiscalize: () => void;
}

const FiscalizeModal: FC<FiscalizeModalProps> = ({ open, onClose, queue, onRunFiscalize }) => (
  <ModalShell
    open={open}
    onClose={onClose}
    title="Fiscalize"
    description="Runs over every settled transaction not yet fiscalized, on both tracks — the organizer we paid and the organizer who owes us are fiscalized by the same run. Idempotent: pressing it repeatedly is safe."
    footer={
      <>
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
        <Button className="bg-blue-600 text-white hover:bg-blue-700" disabled={queue.length === 0} onClick={onRunFiscalize}>
          Run Fiscalize · {queue.length} transaction{queue.length === 1 ? '' : 's'}
        </Button>
      </>
    }
  >
    <div className="overflow-hidden rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow className="bg-slate-100 dark:bg-[#272727]">
            <TableHead className="px-4">Transaction</TableHead>
            <TableHead className="px-4">Module</TableHead>
            <TableHead className="px-4">Statement</TableHead>
            <TableHead className="px-4">Current status</TableHead>
            <TableHead className="px-4 text-right">Pleis net</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {queue.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-muted-foreground h-24 text-center">
                Nothing to fiscalize
              </TableCell>
            </TableRow>
          ) : (
            queue.map((item) => (
              <TableRow key={`${item.statement}-${item.transactionId}`}>
                <TableCell className="px-4 font-mono text-xs">{item.transactionId}</TableCell>
                <TableCell className="px-4">{item.module}</TableCell>
                <TableCell className="px-4 font-mono text-xs">{item.statement}</TableCell>
                <TableCell className="px-4">
                  <CustomBadge variant={FISCAL_STATUS_CONFIG[item.currentStatus]}>{item.currentStatus}</CustomBadge>
                </TableCell>
                <TableCell className="px-4 text-right tabular-nums">{formatEuro(item.pleisNet)}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  </ModalShell>
);

export default FiscalizeModal;
