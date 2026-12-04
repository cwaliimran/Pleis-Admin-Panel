'use client';

import { Button } from '@/components/ui/button';
import { FC, ReactNode, useEffect, useMemo, useState } from 'react';
import DateField from '../../../date-field';
import { DEFAULT_PERIOD_END } from '../../data/mock-data';
import { formatEuro, nextDayAt } from '../../forms/format';
import { buildSettlementSelection } from '../../forms/settlement';
import { EligibleTransaction } from '../../types/types';
import ModalShell from './modal-shell';

export interface GenerateStatementInput {
  periodEnd: string;
  resolvedEnd: string;
  executionDate: string;
}

interface GeneratePayoutStatementModalProps {
  open: boolean;
  onClose: () => void;
  periodStart: string;
  eligibleTransactions: EligibleTransaction[];
  onGenerate: (input: GenerateStatementInput) => void;
}

const FIELD_LABEL = 'text-muted-foreground text-[11px] font-semibold tracking-wider uppercase';

const SelectionRow: FC<{ label: ReactNode; hint?: string; value: ReactNode; strong?: boolean }> = ({ label, hint, value, strong }) => (
  <tr className="border-t">
    <td className="px-4 py-2.5">
      <p>{label}</p>
      {hint && <p className="text-muted-foreground text-xs">{hint}</p>}
    </td>
    <td className={`px-4 py-2.5 text-right tabular-nums ${strong ? 'font-semibold' : ''}`}>{value}</td>
  </tr>
);

const GeneratePayoutStatementModal: FC<GeneratePayoutStatementModalProps> = ({ open, onClose, periodStart, eligibleTransactions, onGenerate }) => {
  const selection = useMemo(() => buildSettlementSelection(eligibleTransactions), [eligibleTransactions]);

  const [periodEnd, setPeriodEnd] = useState(DEFAULT_PERIOD_END);
  const [resolvedEnd, setResolvedEnd] = useState(nextDayAt(DEFAULT_PERIOD_END, selection.latestWorkingDayStart));
  const [executionDate, setExecutionDate] = useState(DEFAULT_PERIOD_END);

  useEffect(() => {
    if (open) {
      setPeriodEnd(DEFAULT_PERIOD_END);
      setResolvedEnd(nextDayAt(DEFAULT_PERIOD_END, selection.latestWorkingDayStart));
      setExecutionDate(DEFAULT_PERIOD_END);
    }
  }, [open, selection.latestWorkingDayStart]);

  const handlePeriodEndChange = (value: string) => {
    setPeriodEnd(value);
    if (value) setResolvedEnd(nextDayAt(value, selection.latestWorkingDayStart));
  };

  const canGenerate = selection.eligibleCount > 0 && Boolean(periodEnd && resolvedEnd && executionDate);

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title="Generate settlement statement"
      maxWidth="sm:max-w-[760px]"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button
            className="bg-blue-600 text-white hover:bg-blue-700"
            disabled={!canGenerate}
            onClick={() => onGenerate({ periodEnd, resolvedEnd, executionDate })}
          >
            Generate & download pain.001
          </Button>
        </>
      }
    >
      <div className="space-y-1.5">
        <p className={FIELD_LABEL}>Period start · automatic</p>
        <p className="text-sm">
          <span className="font-semibold tabular-nums">{periodStart}</span>
          <span className="text-muted-foreground">
            {' '}
            — the resolved end of the last non-cancelled statement, so the chain holds with no gap and no overlap
          </span>
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <DateField label="Period end · you pick the day" labelClassName={FIELD_LABEL} value={periodEnd} onChange={handlePeriodEndChange} />
        <DateField label="Resolved end · you may override" labelClassName={FIELD_LABEL} value={resolvedEnd} onChange={setResolvedEnd} includeTime />
        <DateField label="Execution date" labelClassName={FIELD_LABEL} value={executionDate} onChange={setExecutionDate} />
      </div>

      <div className="overflow-hidden rounded-lg border">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-100 dark:bg-[#272727]">
              <th className="px-4 py-2.5 text-left font-medium">Selection</th>
              <th className="px-4 py-2.5 text-right font-medium">Value</th>
            </tr>
          </thead>
          <tbody>
            <SelectionRow
              label="Eligible transactions · both tracks (PENDING · no statement · service completed)"
              value={selection.eligibleCount}
              strong
            />
            <SelectionRow
              label="Organizers in credit → one CdtTrfTxInf each"
              value={
                <>
                  <span className="font-semibold">{selection.inCredit.length}</span> line{selection.inCredit.length === 1 ? '' : 's'}
                </>
              }
            />
            <SelectionRow label="Organizers who owe → eRačun only, no line in the file" value={selection.owing.length} strong />
            <SelectionRow
              label="Commission → single self-transfer line, locked → operating account"
              hint="Σ pleis_net less what organizers who owe pay by eRačun"
              value={
                <>
                  <span className="font-semibold">1</span> line · {formatEuro(selection.commissionLine)}
                </>
              }
            />
            <SelectionRow label="Organizer total" value={formatEuro(selection.organizerTotal)} />
            <SelectionRow label={`Control sum (NbOfTxs ${selection.nbOfTxs})`} value={formatEuro(selection.controlSum)} strong />
          </tbody>
        </table>
      </div>
    </ModalShell>
  );
};

export default GeneratePayoutStatementModal;
