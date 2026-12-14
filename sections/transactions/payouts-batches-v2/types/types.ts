export type PayoutStatementStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED';

export type OffAppBatchStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED';

export type FiscalizationCurrentStatus = 'NOT_FISCALIZED' | 'FISCALIZATION_FAILED';

export type TransactionModule = 'Ticketing' | 'Ordering' | 'Reservation' | 'Loyalty';

export interface OrganizerCompany {
  id: string;
  name: string;
  iban: string;
  workingDayStart: string;
}

export interface EligibleTransaction {
  id: string;
  transactionId: string;
  module: TransactionModule;
  organizerCompanyId: string;
  organizerNet: number;
  pleisNet: number;
  eligibleAt?: string;
  isCarry?: boolean;
}

export type StatementLineKind = 'organizer' | 'commission' | 'carried' | 'funding';

export interface StatementLine {
  id: string;
  kind: StatementLineKind;
  beneficiary: string;
  note: string;
  iban: string | null;
  transactionsCount: number | null;
  amount: number;
}

export interface PayoutStatement {
  id: string;
  code: string;
  fileName: string | null;
  msgId: string | null;
  executionDate?: string;
  periodStart: string;
  periodEnd: string;
  resolvedEnd: string;
  generatedAt: string;
  generatedBy: string;
  transactionsCount: number;
  linesCount: number;
  linesNote: string;
  organizerTotal: number;
  commission: number | null;
  controlSum: number | null;
  pleisFunding?: number;
  status: PayoutStatementStatus;
  confirmedAt?: string;
  lines: StatementLine[];
  transactions: EligibleTransaction[];
}

export interface FiscalizeQueueItem {
  transactionId: string;
  module: TransactionModule;
  statement: string;
  currentStatus: FiscalizationCurrentStatus;
  pleisNet: number;
}

export interface OffAppOrder {
  id: string;
  transactionId: string;
  organizerCompany: string;
  orderValue: number;
}

export interface OffAppBatch {
  id: string;
  code: string;
  periodStart: string;
  periodEnd: string;
  generatedAt: string;
  generatedBy: string;
  ordersCount: number;
  offAppOrderValue: number;
  pleisCommission: number;
  linesCount: number;
  status: OffAppBatchStatus;
  confirmedAt?: string;
}
