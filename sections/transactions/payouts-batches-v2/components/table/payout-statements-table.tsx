'use client';

import CustomBadge from '@/components/ui/custom-badge';
import TableHeadCustom from '@/components/table/table-head-custom';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import { showSuccess } from '@/utils/toast';
import Link from 'next/link';
import { FC, ReactNode } from 'react';
import { STATEMENT_STATUS_CONFIG } from '../../config/config';
import { downloadStatement } from '../../forms/download-statement';
import { formatEuro } from '../../forms/format';
import { PayoutStatement } from '../../types/types';

const TRANSACTIONS_HISTORY_PATH = '/super-admin/transactions-history-v2';

const HEAD_LABEL = [
  { id: 'statement', label: 'Statement', align: 'left', className: 'w-[275px] whitespace-nowrap' },
  { id: 'period', label: 'Period', align: 'left', className: 'w-[200px] whitespace-nowrap' },
  { id: 'generated', label: 'Generated', align: 'left', className: 'w-[160px] whitespace-nowrap' },
  { id: 'transactions', label: 'Transactions', align: 'right', className: 'w-[130px] whitespace-nowrap' },
  { id: 'lines', label: 'Lines', align: 'left', className: 'w-[255px] whitespace-nowrap' },
  { id: 'organizerTotal', label: 'Organizer total', align: 'right', className: 'w-[160px] whitespace-nowrap' },
  { id: 'commission', label: 'Commission', align: 'right', className: 'w-[175px] whitespace-nowrap' },
  { id: 'controlSum', label: 'Control sum', align: 'right', className: 'w-[150px] whitespace-nowrap' },
  { id: 'status', label: 'Status', align: 'left', className: 'w-[185px] whitespace-nowrap' },
  { id: 'actions', label: 'Actions', align: 'right', className: 'w-[220px] whitespace-nowrap' },
];

const TABLE_MIN_WIDTH = 'min-w-[1850px]';

const Stack: FC<{ primary: ReactNode; secondary?: ReactNode[]; mono?: boolean; align?: 'left' | 'right' }> = ({
  primary,
  secondary = [],
  mono,
  align = 'left',
}) => (
  <div className={`space-y-0.5 whitespace-normal ${align === 'right' ? 'text-right' : ''}`}>
    <div className={`text-sm leading-5 ${mono ? 'font-mono text-xs font-semibold' : ''}`}>{primary}</div>
    {secondary.filter(Boolean).map((line, idx) => (
      <p key={idx} className={`text-muted-foreground text-xs leading-4 break-words ${mono ? 'font-mono text-[11px]' : ''}`}>
        {line}
      </p>
    ))}
  </div>
);

interface PayoutStatementsTableProps {
  data: PayoutStatement[];
  onViewLines: (statement: PayoutStatement) => void;
  onConfirm: (id: string) => void;
  onCancel: (id: string) => void;
}

const PayoutStatementsTable: FC<PayoutStatementsTableProps> = ({ data, onViewLines, onConfirm, onCancel }) => (
  <Table className={`${TABLE_MIN_WIDTH} table-fixed [&_td]:px-4 [&_td]:py-3 [&_th]:px-4`}>
    <TableHeadCustom headLabel={HEAD_LABEL} />

    <TableBody>
      {data.length === 0 ? (
        <TableRow>
          <TableCell colSpan={HEAD_LABEL.length} className="text-muted-foreground h-40 text-center">
            No settlement statements yet
          </TableCell>
        </TableRow>
      ) : (
        data.map((statement) => (
          <TableRow key={statement.id} className="hover:bg-muted/50 h-16 transition-colors">
            <TableCell>
              <Stack
                mono
                primary={statement.code}
                secondary={[statement.fileName ? `${statement.fileName} · MsgId ${statement.msgId}` : 'No file built']}
              />
            </TableCell>

            <TableCell>
              <span className="text-sm whitespace-nowrap tabular-nums">
                {statement.periodStart} – {statement.periodEnd}
              </span>
            </TableCell>

            <TableCell>
              <Stack
                primary={<span className="whitespace-nowrap tabular-nums">{statement.generatedAt}</span>}
                secondary={[`by ${statement.generatedBy}`]}
              />
            </TableCell>

            <TableCell className="text-right">
              <Link
                href={TRANSACTIONS_HISTORY_PATH}
                className="text-sm font-medium text-blue-600 tabular-nums underline underline-offset-4 hover:text-blue-700 dark:text-blue-400"
              >
                {statement.transactionsCount}
              </Link>
            </TableCell>

            <TableCell>
              <Stack primary={<span className="tabular-nums">{statement.linesCount}</span>} secondary={[statement.linesNote]} />
            </TableCell>

            <TableCell className="text-right">
              <span className="text-sm font-medium tabular-nums">{formatEuro(statement.organizerTotal)}</span>
            </TableCell>

            <TableCell className="text-right">
              <Stack
                align="right"
                primary={<span className="tabular-nums">{formatEuro(statement.commission)}</span>}
                secondary={[statement.pleisFunding ? `Pleis funding ${formatEuro(statement.pleisFunding)} · operating → locked` : undefined]}
              />
            </TableCell>

            <TableCell>
              <Stack
                align="right"
                primary={<span className="font-medium tabular-nums">{formatEuro(statement.controlSum)}</span>}
                secondary={[statement.fileName ? 'What the file moves' : 'No transfer reaches €0.01']}
              />
            </TableCell>

            <TableCell>
              <Stack
                primary={<CustomBadge variant={STATEMENT_STATUS_CONFIG[statement.status]}>{statement.status}</CustomBadge>}
                secondary={[statement.confirmedAt ? `confirmed ${statement.confirmedAt}` : undefined]}
              />
            </TableCell>

            <TableCell>
              <div className="flex flex-wrap items-center justify-end gap-2">
                {statement.status === 'PENDING' && (
                  <>
                    <Button size="sm" className="h-8 bg-blue-600 text-white hover:bg-blue-700" onClick={() => onConfirm(statement.id)}>
                      Confirm
                    </Button>
                    <Button size="sm" variant="outline" className="h-8 text-red-600 dark:text-red-400" onClick={() => onCancel(statement.id)}>
                      Cancel
                    </Button>
                  </>
                )}
                <Button size="sm" variant="outline" className="h-8" disabled={!statement.fileName} onClick={() => downloadStatement(statement)}>
                  pain.001
                </Button>
                <Button size="sm" variant="outline" className="h-8" onClick={() => onViewLines(statement)}>
                  Lines
                </Button>
                {statement.status === 'CONFIRMED' && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-muted-foreground h-8"
                    onClick={() => showSuccess(`Opening eRačuni for ${statement.code}`)}
                  >
                    eRačuni
                  </Button>
                )}
              </div>
            </TableCell>
          </TableRow>
        ))
      )}
    </TableBody>
  </Table>
);

export default PayoutStatementsTable;
