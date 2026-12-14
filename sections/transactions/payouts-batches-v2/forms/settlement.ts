import { DEFAULT_PERIOD_END, ORGANIZER_COMPANIES, PLEIS_OPERATING_ACCOUNT } from '../data/mock-data';
import { EligibleTransaction, OrganizerCompany, StatementLine } from '../types/types';
import { dotsDateTimeToIso, nextDayAt } from './format';

const roundCents = (value: number): number => Math.round(value * 100) / 100;

const pluralize = (count: number, word: string): string => `${count} ${word}${count === 1 ? '' : 's'}`;

export interface OrganizerPosition {
  company: OrganizerCompany;
  transactionsCount: number;
  position: number;
}

export interface SettlementSelection {
  eligibleCount: number;
  inCredit: OrganizerPosition[];
  owing: OrganizerPosition[];
  organizerTotal: number;
  pleisNetTotal: number;
  commissionLine: number;
  pleisFunding: number;
  controlSum: number;
  nbOfTxs: number;
  lines: StatementLine[];
}

export const getDefaultPeriodEnd = (periodStart: string): string => {
  const startDate = dotsDateTimeToIso(periodStart).slice(0, 10);
  return startDate > DEFAULT_PERIOD_END ? startDate : DEFAULT_PERIOD_END;
};

export const resolveStatementEnd = (transactions: EligibleTransaction[], periodEnd: string): string => {
  const latestStart = ORGANIZER_COMPANIES.reduce((latest, company) => {
    if (company.workingDayStart <= latest) return latest;
    const cutoff = nextDayAt(periodEnd, company.workingDayStart);
    const participates = transactions.some(
      (transaction) => transaction.organizerCompanyId === company.id && (!transaction.eligibleAt || transaction.eligibleAt <= cutoff)
    );
    return participates ? company.workingDayStart : latest;
  }, '00:00');
  return nextDayAt(periodEnd, latestStart);
};

export const getStatementTransactions = (transactions: EligibleTransaction[], resolvedEnd: string): EligibleTransaction[] =>
  transactions.filter((transaction) => !transaction.eligibleAt || transaction.eligibleAt <= resolvedEnd);

export const calculateSelection = (transactions: EligibleTransaction[]): SettlementSelection => {
  const positions = ORGANIZER_COMPANIES.map((company) => {
    const companyTransactions = transactions.filter((transaction) => transaction.organizerCompanyId === company.id);
    return {
      company,
      transactionsCount: companyTransactions.length,
      position: roundCents(companyTransactions.reduce((sum, transaction) => sum + transaction.organizerNet, 0)),
    };
  }).filter((position) => position.transactionsCount > 0);

  const inCredit = positions.filter((position) => position.position > 0);
  const owing = positions.filter((position) => position.position <= 0);
  const organizerTotal = roundCents(inCredit.reduce((sum, position) => sum + position.position, 0));
  const pleisNetTotal = roundCents(transactions.reduce((sum, transaction) => sum + transaction.pleisNet, 0));
  // A carried balance was already covered by the statement that created it.
  const carryCoverage = transactions.reduce((sum, transaction) => sum + (transaction.isCarry ? -transaction.organizerNet : 0), 0);
  const commissionAfterPositions = roundCents(pleisNetTotal + carryCoverage + owing.reduce((sum, position) => sum + position.position, 0));
  const commissionLine = Math.max(0, commissionAfterPositions);
  const pleisFunding = Math.max(0, -commissionAfterPositions);
  const lines: StatementLine[] = [
    ...inCredit.map((position) => ({
      id: `line-${position.company.id}`,
      kind: 'organizer' as const,
      beneficiary: position.company.name,
      note: pluralize(position.transactionsCount, 'transaction'),
      iban: position.company.iban,
      transactionsCount: position.transactionsCount,
      amount: position.position,
    })),
    ...(commissionLine >= 0.01
      ? [
          {
            id: 'line-commission',
            kind: 'commission' as const,
            beneficiary: PLEIS_OPERATING_ACCOUNT.beneficiary,
            note: PLEIS_OPERATING_ACCOUNT.note,
            iban: PLEIS_OPERATING_ACCOUNT.iban,
            transactionsCount: null,
            amount: commissionLine,
          },
        ]
      : []),
    ...owing.map((position) => ({
      id: `carried-${position.company.id}`,
      kind: 'carried' as const,
      beneficiary: position.company.name,
      note: `${pluralize(position.transactionsCount, 'transaction')} · ${position.position < 0 ? 'Negative position carried forward' : 'Zero position'}`,
      iban: null,
      transactionsCount: position.transactionsCount,
      amount: position.position,
    })),
    ...(pleisFunding >= 0.01
      ? [
          {
            id: 'line-funding',
            kind: 'funding' as const,
            beneficiary: 'Operating → locked account',
            note: 'Transfer before confirming the statement',
            iban: null,
            transactionsCount: null,
            amount: pleisFunding,
          },
        ]
      : []),
  ];

  return {
    eligibleCount: transactions.length,
    inCredit,
    owing,
    organizerTotal,
    pleisNetTotal,
    commissionLine,
    pleisFunding,
    controlSum: roundCents(organizerTotal + commissionLine),
    nbOfTxs: inCredit.length + Number(commissionLine >= 0.01),
    lines,
  };
};
