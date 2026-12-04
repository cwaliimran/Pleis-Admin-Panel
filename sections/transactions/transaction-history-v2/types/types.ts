export type TransactionCategory = 'ticketing' | 'ordering' | 'reservations' | 'subscriptions' | 'loyalty';

export type TransactionDateBasis =
  'captured_at' | 'created_at' | 'updated_at' | 'payout_eligible_at' | 'settled_at' | 'fiscalized_at' | 'document_generated_at' | 'excluded_at';

export type TransactionStatus = 'completed' | 'refunded' | 'failed';

export type SettlementStatus = 'PENDING' | 'HELD' | 'PAID' | 'EXCLUDED' | null;

export type FiscalizationStatus = 'NOT_FISCALIZED' | 'FISCALIZED' | 'FISCALIZATION_FAILED' | null;

export type DocumentCode = 'INV' | 'CONF' | 'STORNO' | 'ERACUN';

export type PayoutStatus = 'PENDING' | 'HELD' | 'PAID' | 'EXCLUDED';

export interface TransactionUser {
  name: string;
  email: string;
}

export interface TransactionParty {
  name: string;
  subtitle: string;
}

export interface TransactionDocument {
  code: DocumentCode;
  label: string;
  subtitle: string;
  /** Confirmation number (payment / cancellation confirmation) or invoice number. */
  number?: string | null;
  /** Invoice id, for invoices (eRačun / invoice / storno invoice). */
  id?: string;
  kind?: string;
}

export interface PaymentAttempt {
  index: number;
  status: 'succeeded' | 'failed' | 'refunded';
  detail: string;
}

export interface MoneySplit {
  gross: number;
  commissionRate: number | null;
  commissionAmount: number | null;
  organizerNet: number | null;
  processingFeeAmount?: number;
  processingFeeRate?: number;
  pleisGross?: number;
  serviceFeeLabel?: string;
  serviceFeeAmount?: number;
  gatewayCostLabel?: string;
  gatewayCostAmount?: number;
  pleisNet?: number | null;
}

export interface SettlementDetail {
  track?: string;
  status: SettlementStatus;
  batch?: string;
  eligibility?: string;
}

export interface FiscalizationDetail {
  status: FiscalizationStatus;
  documentStatus: string;
  documents: TransactionDocument[];
}

export interface TransactionDetail {
  moneySplit: MoneySplit;
  parties: {
    buyer: TransactionParty;
    organizer?: TransactionParty;
    pleis: TransactionParty;
  };
  settlement: SettlementDetail;
  fiscalization: FiscalizationDetail;
  paymentAttempts: PaymentAttempt[];
}

export interface Transaction {
  id: string;
  /** PaymentLedgerEntry id (exclude from payout). */
  ledgerEntryId?: string;
  orderId?: string;
  paymentChannel?: 'pleis' | 'offapp';
  edited?: boolean;
  transactionId: string;
  reference: string;
  user: TransactionUser | null;
  organization: string | null;
  category: TransactionCategory;
  subtype: string;
  description?: string;
  event?: {
    name: string;
    venue: string;
    startsAt: string;
    endsAt: string;
    tickets: {
      code: string;
      name: string;
      status: string;
      price: number;
      serviceFee: number;
      vat: string;
      holder: string;
      ownership: string;
      scans: number;
      resaleProtection: string;
    }[];
  };
  billing?: { type: string; address: string; language: string; source: string };
  status: TransactionStatus;
  amount: number;
  amountNote?: string;
  commissionRate: number | null;
  commissionAmount: number | null;
  organizerNet: number | null;
  pleisNet?: number | null;
  pleisNetNote?: string;
  paymentMethod?: string;
  paymentSubNote?: string;
  settlementStatus: SettlementStatus;
  settlementNote?: string;
  fiscalizationStatus: FiscalizationStatus;
  documents: DocumentCode[];
  capturedAt: string | null;
  dates?: Partial<Record<Exclude<TransactionDateBasis, 'captured_at'>, string>>;
  detail: TransactionDetail;
}

export interface TransactionStat {
  key: string;
  title: string;
  value: string;
  note?: string;
  raise?: string;
}
