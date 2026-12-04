'use client';

import { Button } from '@/components/ui/button';
import { useBoolean } from '@/hooks/useBoolean';
import { showSuccess } from '@/utils/toast';
import { Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import FiscalizeModal from './components/modals/fiscalize-modal';
import GeneratePayoutStatementModal, { GenerateStatementInput } from './components/modals/generate-payout-statement-modal';
import StatementLinesModal from './components/modals/statement-lines-modal';
import PayoutsStatCard from './components/stats/payouts-stat-card';
import PayoutsCard from './components/table/payouts-card';
import { WHITE_PILL_BUTTON } from './config/config';
import {
  CURRENT_USER,
  INITIAL_ELIGIBLE_TRANSACTIONS,
  INITIAL_FISCALIZE_QUEUE,
  INITIAL_PAYOUT_STATEMENTS,
  INITIAL_SETTLED_FISCALIZED,
} from './data/mock-data';
import { dotsDateTimeToIso, formatEuro, isoDateTimeToDots, isoDateToDots, nowLabel } from './forms/format';
import { downloadStatement } from './forms/download-statement';
import { calculateSelection, getDefaultPeriodEnd, getStatementTransactions, resolveStatementEnd } from './forms/settlement';
import { EligibleTransaction, FiscalizeQueueItem, PayoutStatement } from './types/types';

const PayoutsBatchesView = () => {
  const [eligibleTransactions, setEligibleTransactions] = useState<EligibleTransaction[]>(INITIAL_ELIGIBLE_TRANSACTIONS);
  const [fiscalizeQueue, setFiscalizeQueue] = useState<FiscalizeQueueItem[]>(INITIAL_FISCALIZE_QUEUE);
  const [payoutStatements, setPayoutStatements] = useState<PayoutStatement[]>(INITIAL_PAYOUT_STATEMENTS);
  const [settledFiscalizedCount, setSettledFiscalizedCount] = useState(INITIAL_SETTLED_FISCALIZED);
  const [linesStatement, setLinesStatement] = useState<PayoutStatement | null>(null);

  const fiscalizeModal = useBoolean();
  const generateStatementModal = useBoolean();
  const linesModal = useBoolean();

  const pendingStatementsCount = payoutStatements.filter((statement) => statement.status === 'PENDING').length;
  const nextPeriodStart = payoutStatements.find((statement) => statement.status !== 'CANCELLED')?.resolvedEnd ?? '—';
  const selection = useMemo(() => {
    const end = resolveStatementEnd(eligibleTransactions, getDefaultPeriodEnd(nextPeriodStart));
    return calculateSelection(getStatementTransactions(eligibleTransactions, end));
  }, [eligibleTransactions, nextPeriodStart]);

  const handleRunFiscalize = () => {
    if (pendingStatementsCount || !fiscalizeQueue.length) return;

    showSuccess(`Fiscalized ${fiscalizeQueue.length} transaction(s)`);
    setSettledFiscalizedCount((prev) => prev + fiscalizeQueue.length);
    setFiscalizeQueue([]);
    fiscalizeModal.onFalse();
  };

  const handleGenerateStatement = ({ periodEnd, resolvedEnd, executionDate }: GenerateStatementInput) => {
    const start = dotsDateTimeToIso(nextPeriodStart);
    if (pendingStatementsCount || (start && (resolvedEnd <= start || periodEnd < start.slice(0, 10)))) return;

    const included = getStatementTransactions(eligibleTransactions, resolvedEnd);
    if (!included.length) return;
    const result = calculateSelection(included);
    const compact = periodEnd.replaceAll('-', '');
    const sequence = String(payoutStatements.filter((statement) => statement.code === `PB-${periodEnd}`).length + 1).padStart(4, '0');
    const hasFile = result.nbOfTxs > 0;
    const newStatement: PayoutStatement = {
      id: `pb-${periodEnd}-${sequence}`,
      code: `PB-${periodEnd}`,
      fileName: hasFile ? `INST.${compact}.${sequence}.xml` : null,
      msgId: hasFile ? `INST${compact}${sequence}` : null,
      executionDate,
      periodStart: nextPeriodStart.split(' ')[0],
      periodEnd: isoDateToDots(periodEnd),
      resolvedEnd: isoDateTimeToDots(resolvedEnd),
      generatedAt: nowLabel(),
      generatedBy: CURRENT_USER,
      transactionsCount: result.eligibleCount,
      linesCount: result.nbOfTxs,
      linesNote: `${result.inCredit.length} in credit · ${result.commissionLine ? '1 commission line' : 'no commission line'} · ${result.owing.length} carried or zero`,
      organizerTotal: result.organizerTotal,
      commission: result.commissionLine ? result.pleisNetTotal : null,
      controlSum: hasFile ? result.controlSum : null,
      pleisFunding: result.pleisFunding,
      status: 'PENDING',
      lines: result.lines,
      transactions: included,
    };

    const includedIds = new Set(included.map((transaction) => transaction.id));
    setPayoutStatements((prev) => [newStatement, ...prev]);
    setEligibleTransactions((prev) => prev.filter((transaction) => !includedIds.has(transaction.id)));
    if (hasFile) downloadStatement(newStatement);
    showSuccess(hasFile ? 'Settlement statement generated and demo XML downloaded' : 'Settlement statement generated');
    generateStatementModal.onFalse();
  };

  const handleConfirmStatement = (id: string) => {
    const statement = payoutStatements.find((item) => item.id === id);
    if (statement?.status !== 'PENDING') return;

    setPayoutStatements((prev) => prev.map((item) => (item.id === id ? { ...item, status: 'CONFIRMED', confirmedAt: nowLabel() } : item)));
    const positions = calculateSelection(statement.transactions).owing;
    const carries = positions.flatMap(({ company, position }) => {
      if (position >= 0) return [];
      const transaction = statement.transactions.find((item) => item.organizerCompanyId === company.id);
      if (!transaction) return [];
      return [
        {
          id: `carry-${statement.id}-${company.id}`,
          transactionId: `Carry · ${statement.code}`,
          module: transaction.module,
          organizerCompanyId: company.id,
          organizerNet: position,
          pleisNet: 0,
          eligibleAt: dotsDateTimeToIso(statement.resolvedEnd),
          isCarry: true,
        },
      ];
    });
    setEligibleTransactions((prev) => [...carries, ...prev]);
    setFiscalizeQueue((prev) => [
      ...prev,
      ...statement.transactions
        .filter((transaction) => !transaction.isCarry)
        .map((transaction) => ({
          transactionId: transaction.transactionId,
          module: transaction.module,
          statement: statement.code,
          currentStatus: 'NOT_FISCALIZED' as const,
          pleisNet: transaction.pleisNet,
        })),
    ]);
    showSuccess(`${statement.code} confirmed — transactions marked SETTLED`);
  };

  const handleCancelStatement = (id: string) => {
    const statement = payoutStatements.find((item) => item.id === id);
    if (statement?.status !== 'PENDING') return;

    setPayoutStatements((prev) => prev.map((item) => (item.id === id ? { ...item, status: 'CANCELLED' } : item)));
    setEligibleTransactions((prev) => [...statement.transactions, ...prev]);
    showSuccess(`${statement.code} cancelled — transactions returned to the next statement`);
  };

  const handleViewLines = (statement: PayoutStatement) => {
    setLinesStatement(statement);
    linesModal.onTrue();
  };

  const handleCloseLines = () => {
    linesModal.onFalse();
    setLinesStatement(null);
  };

  return (
    <div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Payouts & billing</h1>

        <Button
          className="flex items-center gap-2 bg-blue-600 text-white hover:bg-blue-700"
          onClick={generateStatementModal.onTrue}
          disabled={eligibleTransactions.length === 0 || pendingStatementsCount > 0}
        >
          <Plus className="h-4 w-4" />
          Generate statement
        </Button>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <PayoutsStatCard
          title="Ready for settlement"
          value={String(selection.eligibleCount)}
          note={
            selection.eligibleCount === 0
              ? 'Nothing waiting for the next statement'
              : `${selection.inCredit.length} organizer(s) in credit · ${formatEuro(selection.organizerTotal)} · ${selection.owing.length} at or below zero, carried`
          }
          raise="100%"
        />
        <PayoutsStatCard
          title="Pending statements"
          value={String(pendingStatementsCount)}
          note={pendingStatementsCount === 0 ? 'Nothing awaiting verification' : 'Awaiting Confirm or Cancel'}
          raise="100%"
        />
        <PayoutsStatCard
          title="Awaiting fiscalization"
          value={String(fiscalizeQueue.length)}
          note={
            pendingStatementsCount
              ? 'Available after the pending statement is confirmed or cancelled.'
              : 'Settled on either track and awaiting fiscalization.'
          }
          action={
            <Button
              variant="outline"
              className={`w-full ${WHITE_PILL_BUTTON}`}
              onClick={fiscalizeModal.onTrue}
              disabled={fiscalizeQueue.length === 0 || pendingStatementsCount > 0}
            >
              Fiscalize · monthly
            </Button>
          }
        />
        <PayoutsStatCard
          title="Settled & fiscalized"
          value={String(settledFiscalizedCount)}
          note="Final state — money moved or billed, and the invoice carries its JIR"
          raise="100%"
        />
      </div>

      <PayoutsCard
        payoutStatements={payoutStatements}
        onViewLines={handleViewLines}
        onConfirmStatement={handleConfirmStatement}
        onCancelStatement={handleCancelStatement}
      />

      <FiscalizeModal open={fiscalizeModal.value} onClose={fiscalizeModal.onFalse} queue={fiscalizeQueue} onRunFiscalize={handleRunFiscalize} />

      <GeneratePayoutStatementModal
        open={generateStatementModal.value}
        onClose={generateStatementModal.onFalse}
        periodStart={nextPeriodStart}
        eligibleTransactions={eligibleTransactions}
        onGenerate={handleGenerateStatement}
      />

      <StatementLinesModal open={linesModal.value} onClose={handleCloseLines} statement={linesStatement} />
    </div>
  );
};

export default PayoutsBatchesView;
