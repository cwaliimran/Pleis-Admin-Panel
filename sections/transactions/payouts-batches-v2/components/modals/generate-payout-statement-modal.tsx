'use client';

import { Button } from '@/components/ui/button';
import { FC, ReactNode, useEffect, useMemo, useState } from 'react';
import DateField from '../../../date-field';
import { dotsDateTimeToIso, formatEuro } from '../../forms/format';
import { calculateSelection, getDefaultPeriodEnd, getStatementTransactions, resolveStatementEnd } from '../../forms/settlement';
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
  const start = dotsDateTimeToIso(periodStart);
  const defaultPeriodEnd = getDefaultPeriodEnd(periodStart);
  const defaultResolvedEnd = resolveStatementEnd(eligibleTransactions, defaultPeriodEnd);

  const [periodEnd, setPeriodEnd] = useState(defaultPeriodEnd);
  const [resolvedEnd, setResolvedEnd] = useState(defaultResolvedEnd);
  const [executionDate, setExecutionDate] = useState(defaultPeriodEnd);

  useEffect(() => {
    if (open) {
      setPeriodEnd(defaultPeriodEnd);
      setResolvedEnd(defaultResolvedEnd);
      setExecutionDate(defaultPeriodEnd);
    }
  }, [open, defaultPeriodEnd, defaultResolvedEnd]);

  const handlePeriodEndChange = (value: string) => {
    setPeriodEnd(value);
    setResolvedEnd(value ? resolveStatementEnd(eligibleTransactions, value) : '');
  };

  const selection = useMemo(
    () => calculateSelection(resolvedEnd ? getStatementTransactions(eligibleTransactions, resolvedEnd) : []),
    [eligibleTransactions, resolvedEnd]
  );
  const invalidPeriod = Boolean(start && ((periodEnd && periodEnd < start.slice(0, 10)) || (resolvedEnd && resolvedEnd <= start)));
  const canGenerate = selection.eligibleCount > 0 && Boolean(periodEnd && resolvedEnd && executionDate) && !invalidPeriod;

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title="Generate settlement statement"
      maxWidth="sm:max-w-[860px]"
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
            {selection.nbOfTxs ? 'Generate & download pain.001' : 'Generate statement'}
          </Button>
        </>
      }
    >
      <div className="space-y-1.5">
        <p className={FIELD_LABEL}>Period start · automatic</p>
        <p className="text-sm">
          <span className="font-semibold tabular-nums">{periodStart}</span>
          <span className="text-muted-foreground"> — the resolved end of the last non-cancelled statement</span>
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <DateField label="Period end · you pick the day" labelClassName={FIELD_LABEL} value={periodEnd} onChange={handlePeriodEndChange} />
        <DateField label="Resolved end · you may override" labelClassName={FIELD_LABEL} value={resolvedEnd} onChange={setResolvedEnd} includeTime />
        <DateField label="Execution date" labelClassName={FIELD_LABEL} value={executionDate} onChange={setExecutionDate} />
      </div>

      {invalidPeriod && (
        <p role="alert" className="text-destructive text-sm">
          The period end must be on or after the start date, and the resolved end must be after the period start.
        </p>
      )}

      <div className="overflow-hidden rounded-lg border">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted">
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
            <SelectionRow
              label="Organizers at or below zero"
              hint="Negative positions carry forward to the next statement."
              value={selection.owing.length}
              strong
            />
            <SelectionRow
              label="Commission transfer"
              value={selection.commissionLine ? `1 line · ${formatEuro(selection.commissionLine)}` : 'No commission line'}
            />
            {selection.pleisFunding > 0 && (
              <SelectionRow label="Pleis funding" hint="Operating → locked account" value={formatEuro(selection.pleisFunding)} />
            )}
            <SelectionRow label="Organizer total" value={formatEuro(selection.organizerTotal)} />
            <SelectionRow
              label={`Control sum (NbOfTxs ${selection.nbOfTxs})`}
              value={formatEuro(selection.nbOfTxs ? selection.controlSum : null)}
              strong
            />
          </tbody>
        </table>
      </div>
    </ModalShell>
  );
};

export default GeneratePayoutStatementModal;
