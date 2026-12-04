'use client';

import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Check } from 'lucide-react';
import { FC } from 'react';
import SaBadge from '../common/sa-badge';
import { formatEuro } from '../../forms/format';
import { PayoutStatement, StatementLineKind } from '../../types/types';
import ModalShell from './modal-shell';

const LINE_LABEL: Record<StatementLineKind, string> = {
  organizer: 'Organizer',
  commission: 'Commission',
  carried: 'Carried',
  funding: 'Pleis funding',
};

interface StatementLinesModalProps {
  open: boolean;
  onClose: () => void;
  statement: PayoutStatement | null;
}

const StatementLinesModal: FC<StatementLinesModalProps> = ({ open, onClose, statement }) => {
  if (!statement) return null;

  const fileLines = statement.lines.filter((line) => line.kind === 'organizer' || line.kind === 'commission');
  const controlSumCents = fileLines.reduce((sum, line) => sum + Math.round(line.amount * 100), 0);
  const reconciled = fileLines.length === statement.linesCount && controlSumCents === Math.round((statement.controlSum ?? 0) * 100);

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title={`Line breakdown — ${statement.code}`}
      description="Organizers in credit receive a transfer. Negative positions carry forward, and a commission transfer appears when it reaches €0.01."
      maxWidth="sm:max-w-[860px]"
      footer={
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="overflow-hidden rounded-lg border">
        <Table className="min-w-[700px]">
          <TableHeader>
            <TableRow className="bg-muted">
              <TableHead className="px-4">Line</TableHead>
              <TableHead className="px-4">Beneficiary</TableHead>
              <TableHead className="px-4">IBAN</TableHead>
              <TableHead className="px-4 text-right">Tx</TableHead>
              <TableHead className="px-4 text-right">InstdAmt</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {statement.lines.map((line) => (
              <TableRow key={line.id} className={line.kind === 'carried' ? 'text-muted-foreground' : ''}>
                <TableCell className="px-4 align-top">
                  <span className="flex items-center gap-1.5">
                    {LINE_LABEL[line.kind]}
                    {(line.kind === 'commission' || line.kind === 'funding') && <SaBadge />}
                  </span>
                </TableCell>
                <TableCell className="px-4 whitespace-normal">
                  <p className="text-foreground font-medium">{line.beneficiary}</p>
                  <p className="text-muted-foreground text-xs">{line.note}</p>
                </TableCell>
                <TableCell className="px-4 font-mono text-xs">{line.iban ?? '—'}</TableCell>
                <TableCell className="px-4 text-right tabular-nums">{line.transactionsCount ?? '—'}</TableCell>
                <TableCell className="px-4 text-right tabular-nums">{formatEuro(line.amount)}</TableCell>
              </TableRow>
            ))}
            <TableRow className="bg-muted/50 font-semibold">
              <TableCell className="px-4" colSpan={4}>
                Control sum
              </TableCell>
              <TableCell className="px-4 text-right tabular-nums">{formatEuro(statement.fileName ? controlSumCents / 100 : null)}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>

      <div className="space-y-1.5 text-sm">
        {reconciled ? (
          <p className="flex items-start gap-2">
            <Check className="mt-0.5 size-4 shrink-0 text-green-600 dark:text-green-400" />
            {statement.fileName ? 'Transfer count and control sum match the statement.' : 'No transfer reaches €0.01, so no file is built.'}
          </p>
        ) : (
          <p role="alert" className="text-destructive">
            Transfer count or control sum differs from the statement.
          </p>
        )}
        {Boolean(statement.pleisFunding) && (
          <p className="text-muted-foreground">Pleis funding {formatEuro(statement.pleisFunding)} · operating → locked account</p>
        )}
      </div>
    </ModalShell>
  );
};

export default StatementLinesModal;
