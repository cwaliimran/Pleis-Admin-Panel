import { ORGANIZER_COMPANIES, PLEIS_OPERATING_ACCOUNT } from '../data/mock-data';
import { EligibleTransaction, OrganizerCompany, StatementLine } from '../types/types';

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
  owedTotal: number;
  pleisNetTotal: number;
  commissionLine: number;
  controlSum: number;
  nbOfTxs: number;
  latestWorkingDayStart: string;
  lines: StatementLine[];
}

export const buildSettlementSelection = (transactions: EligibleTransaction[]): SettlementSelection => {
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
  const owedTotal = roundCents(owing.reduce((sum, position) => sum + Math.abs(position.position), 0));
  const pleisNetTotal = roundCents(transactions.reduce((sum, transaction) => sum + transaction.pleisNet, 0));
  const commissionLine = roundCents(pleisNetTotal - owedTotal);
  const latestWorkingDayStart = positions.reduce((latest, position) => (position.company.workingDayStart > latest ? position.company.workingDayStart : latest), '00:00');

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
    {
      id: 'line-commission',
      kind: 'commission',
      beneficiary: PLEIS_OPERATING_ACCOUNT.beneficiary,
      note: PLEIS_OPERATING_ACCOUNT.note,
      iban: PLEIS_OPERATING_ACCOUNT.iban,
      transactionsCount: null,
      amount: commissionLine,
    },
    ...owing.map((position) => ({
      id: `owing-${position.company.id}`,
      kind: 'owing' as const,
      beneficiary: position.company.name,
      note: `${pluralize(position.transactionsCount, 'transaction')} · eRačun only`,
      iban: null,
      transactionsCount: position.transactionsCount,
      amount: Math.abs(position.position),
    })),
  ];

  return {
    eligibleCount: transactions.length,
    inCredit,
    owing,
    organizerTotal,
    owedTotal,
    pleisNetTotal,
    commissionLine,
    controlSum: roundCents(organizerTotal + commissionLine),
    nbOfTxs: inCredit.length + 1,
    latestWorkingDayStart,
    lines,
  };
};
