export type TransactionCategory = 'ticketing' | 'ordering' | 'reservations' | 'subscriptions' | 'loyalty';

export type TransactionDateBasis =
  'captured_at' | 'created_at' | 'updated_at' | 'payout_eligible_at' | 'settled_at' | 'fiscalized_at' | 'document_generated_at' | 'excluded_at';

/** Logging Schema v17 transactions.status, plus partially_refunded (an original still completed while reverse rows cover part of it). */
export type TransactionStatus =
  | 'pending'
  | 'awaiting_confirmation'
  | 'awaiting_payment'
  | 'completed'
  | 'failed'
  | 'cancelled'
  | 'expired'
  | 'refunded'
  | 'partially_refunded';

/** Logging Schema v16 transaction_type. */
export type TransactionType =
  | 'ticketing_purchase'
  | 'ticketing_transfer'
  | 'ticketing_refund'
  | 'reservation_purchase'
  | 'reservation_refund'
  | 'reservation_commission'
  | 'reservation_cancel_penalty'
  | 'ordering_purchase'
  | 'ordering_refund'
  | 'loyalty_reward_redemption'
  | 'subscription_payment'
  | 'subscription_refund'
  | 'balance_carry';

/** Logging Schema v17 document_status. NONE is correct on the off-app track. */
export type DocumentStatus = 'NONE' | 'PENDING' | 'GENERATED' | 'FAILED';

export type RefundCause = 'guest' | 'organizer' | 'pleis';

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
  tipAmount?: number;
  voucherAmount?: number;
  capturedAmount?: number | null;
  /** Reverse row, organizer cause: the processing fee of the refund (P2) the organizer pays. */
  refundProcessingFeeAmount?: number;
  /** Reverse row, guest cause: both processing fees kept from the guest. */
  cancelFeeAmount?: number;
  /** Where the snapshotted rates came from (superadmin only). */
  rateSource?: string | null;
  /** Reservation prepayment: its commission row, written at check-in or no-show. */
  reservationCommission?: ReservationCommission;
}

export interface FinalSplitRefund {
  amount: number | null;
  cause: string | null;
  reason: string | null;
  at: string | null;
}

export interface FinalSplit {
  paidByGuest: number | null;
  refundedToGuest: number | null;
  cancelFee: number | null;
  processingFee: number | null;
  commission: number | null;
  commissionState: ReservationCommission['state'] | null;
  penalty: number | null;
  organizerNet: number | null;
  pleisNet?: number | null;
  declinedRefunds: FinalSplitRefund[];
  pendingRefunds: FinalSplitRefund[];
}

export interface ReservationCommission {
  state: 'pending' | 'charged' | 'not_charged';
  amount: number | null;
  rate: number | null;
  floor: number | null;
  cap: number | null;
  chargedAt: string | null;
  chargedOn: string | null;
  status: string | null;
  /** The split once the commission is charged. */
  organizerNet: number | null;
  pleisNet: number | null;
}

export interface SettlementDetail {
  track?: string;
  status: SettlementStatus;
  batch?: string;
  eligibility?: string;
  payoutEligibleAt?: string | null;
  exclusionReason?: string | null;
}

export interface RefundDetail {
  refundedAmount: number | null;
  pendingAmount: number | null;
  causedBy: RefundCause | null;
  reasonCode: string | null;
  number: string | null;
  linkedEntryId: string | null;
}

export interface LinkedRow {
  id: string;
  transactionType: TransactionType | null;
  amount: number | null;
  organizerNet: number | null;
  status: TransactionStatus;
  capturedAt: string | null;
}

/** Order content (ordering_log + order_item_log). */
export interface OrderContent {
  kind: 'order';
  orderNumber?: string;
  status?: string;
  delivery?: string;
  table?: string;
  items: { name: string; quantity: number; unitPrice: number; lineTotal: number; vat?: string; delivered?: boolean }[];
  combos: { name: string; quantity: number; lineTotal: number; items: string[] }[];
  subtotal: number;
  tip?: number;
  voucher?: number;
  total: number;
  paidAt?: string;
}

/** Reservation content (reservation_log) and its voucher. */
export interface ReservationContent {
  kind: 'reservation';
  bookingId?: string;
  type?: string;
  venue?: string;
  arrival?: string;
  guests?: number;
  tables?: number;
  occasion?: string;
  notes?: string;
  contact?: string;
  status?: string;
  prepaid?: number;
  freeCancellationUntil?: string;
  checkedIn?: string;
  noShow?: string;
  voucher?: { code: string; status?: string; balance: number; initial: number; used: number };
}

/** Commission / penalty / carry row: nothing captured, explained line by line. */
export interface CostRowContent {
  kind: 'cost';
  title: string;
  lines: [string, string][];
}

/** Reverse row: what it reverses and what it cost (prototype v12.8 refund section). */
export interface ReverseDetail {
  reversesEntryId: string | null;
  reversesType?: TransactionType | null;
  reversesAmount?: number | null;
  reversesStatus?: TransactionStatus;
  refundNumber: string | null;
  reason: string | null;
  note?: string;
  cause: RefundCause | null;
  channel: string | null;
  partRefunded: number | null;
  refundedToGuest: number | null;
  voucherReleased?: number;
  cancelFee?: number;
  refundProcessingFee?: number;
  commissionReturned: number | null;
  gatewayCost: number | null;
  organizerNet: number | null;
  status: TransactionStatus | null;
}

/** A reverse row listed on its original. */
export interface RefundRow {
  id: string;
  refundNumber: string | null;
  reason: string | null;
  cause: RefundCause | null;
  amount: number | null;
  status: TransactionStatus;
  capturedAt: string | null;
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
  refund?: RefundDetail;
  linkedRows?: LinkedRow[];
  paymentComposition?: { type: string; amount: number }[];
  content?: OrderContent | ReservationContent | CostRowContent;
  reverse?: ReverseDetail;
  refunds?: RefundRow[];
  /** Reservation payment: all of its rows added up (payment, refunds, commission, penalty). */
  finalSplit?: FinalSplit;
}

export interface Transaction {
  id: string;
  /** PaymentLedgerEntry id (exclude from payout). */
  ledgerEntryId?: string;
  orderId?: string;
  paymentChannel?: 'pleis' | 'offapp';
  edited?: boolean;
  transactionType?: TransactionType | null;
  documentStatus?: DocumentStatus;
  processingFeeAmount?: number | null;
  refundedAmount?: number | null;
  refundCause?: RefundCause | null;
  refundNumber?: string | null;
  linkedEntryId?: string | null;
  /** Split computed on read because the row has no stored v17 split yet. */
  splitProvisional?: boolean;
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
      id?: string;
      code: string;
      name: string;
      status: string;
      price: number;
      serviceFee: number;
      vat: string;
      holder: string;
      ownership: string;
      scans: number | string;
      resaleProtection: string;
    }[];
  };
  billing?: { type: string; name?: string; oib?: string; address: string; language: string; source: string };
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

/** Scope options the API returns for the caller (company: superadmin only). */
export interface TransactionFacets {
  companies?: { value: string; label: string }[];
  organizations: { value: string; label: string; company: string | null }[];
}

export interface TransactionStat {
  key: string;
  title: string;
  value: string;
  note?: string;
  raise?: string;
}
