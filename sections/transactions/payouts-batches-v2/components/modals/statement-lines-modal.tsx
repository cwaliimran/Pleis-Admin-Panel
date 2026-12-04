'use client';

import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Check } from 'lucide-react';
import { FC } from 'react';
import SaBadge from '../common/sa-badge';
import { STATEMENT_CHECKS } from '../../data/mock-data';
import { formatEuro } from '../../forms/format';
import { PayoutStatement, StatementLineKind } from '../../types/types';
import ModalShell from './modal-shell';

const LINE_LABEL: Record<StatementLineKind, string> = {
  organizer: 'Organizer',
  commission: 'Commission',
  owing: 'Owes · eRačun',
};

interface StatementLinesModalProps {
  open: boolean;
  onClose: () => void;
  statement: PayoutStatement | null;
}

const StatementLinesModal: FC<StatementLinesModalProps> = ({ open, onClose, statement }) => {
  if (!statement) return null;

  const fileLines = statement.lines.filter((line) => line.kind !== 'owing');
  const owingLines = statement.lines.filter((line) => line.kind === 'owing');
  const controlSum = fileLines.reduce((sum, line) => sum + line.amount, 0);

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title={`Line breakdown — ${statement.code}`}
      description="One CdtTrfTxInf per organizer in credit, plus exactly one commission line. An organizer who owes appears here too, with no line in the file — the eRačun collects it. EndToEndId HR99 · ChrgBr SLEV"
      maxWidth="sm:max-w-[820px]"
      footer={
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="overflow-x-auto rounded-lg border">
        <Table className="min-w-[700px]">
          <TableHeader>
            <TableRow className="bg-slate-100 dark:bg-[#272727]">
              <TableHead className="px-4">Line</TableHead>
              <TableHead className="px-4">Beneficiary</TableHead>
              <TableHead className="px-4">IBAN</TableHead>
              <TableHead className="px-4 text-right">Tx</TableHead>
              <TableHead className="px-4 text-right">InstdAmt</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...fileLines, ...owingLines].map((line) => (
              <TableRow key={line.id} className={line.kind === 'owing' ? 'text-muted-foreground' : ''}>
                <TableCell className="px-4 align-top">
                  <span className="flex items-center gap-1.5">
                    {LINE_LABEL[line.kind]}
                    {line.kind === 'commission' && <SaBadge />}
                  </span>
                </TableCell>
                <TableCell className="px-4 whitespace-normal">
                  <p className="text-foreground font-medium">{line.beneficiary}</p>
                  <p className="text-muted-foreground text-xs">{line.note}</p>
                </TableCell>
                <TableCell className="px-4 font-mono text-xs">{line.iban ?? '— no line in the file'}</TableCell>
                <TableCell className="px-4 text-right tabular-nums">{line.transactionsCount ?? '—'}</TableCell>
                <TableCell className="px-4 text-right tabular-nums">{line.kind === 'owing' ? `(${formatEuro(line.amount)})` : formatEuro(line.amount)}</TableCell>
              </TableRow>
            ))}
            <TableRow className="bg-slate-50 font-semibold dark:bg-[#272727]/60">
              <TableCell className="px-4" colSpan={4}>
                Control sum
              </TableCell>
              <TableCell className="px-4 text-right tabular-nums">{formatEuro(controlSum)}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>

      <ul className="space-y-1.5">
        {STATEMENT_CHECKS.map((check) => (
          <li key={check} className="flex items-center gap-2 text-sm">
            <Check className="h-4 w-4 shrink-0 text-green-600 dark:text-green-400" />
            {check}
          </li>
        ))}
      </ul>
    </ModalShell>
  );
};

export default StatementLinesModal;
