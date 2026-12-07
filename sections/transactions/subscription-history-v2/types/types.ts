export type SubscriptionTransactionType = 'first_payment' | 'renewal' | 'upgrade' | 'plan_change';

export type SubscriptionTransactionStatus = 'paid' | 'failed';

export type CardBrand = 'visa' | 'mastercard';

export interface SubscriptionInvoice {
  number: string;
  downloadable: boolean;
  /** Billko invoice id (invoice PDF) */
  id?: string;
}

export interface SubscriptionTransaction {
  id: string;
  date: string;
  companyId: string;
  company: string;
  description: string;
  type: SubscriptionTransactionType;
  periodStart: string;
  periodEnd: string;
  amount: number;
  cardBrand: CardBrand;
  cardLast4: string;
  status: SubscriptionTransactionStatus;
  invoice: SubscriptionInvoice | null;
}
