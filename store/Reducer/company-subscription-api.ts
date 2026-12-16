/**
 * Company subscription (Subscription spec v3.5): admin Manage Subscriptions, Edit window,
 * Price Management; organizer Payments > Subscription. Injected into an existing API slice.
 */
import { loyaltyTransactionsApi } from './loyalty-transactions-api';

export type Module = 'ordering' | 'reservations' | 'ticketing' | 'loyalty';
export type Contract = 'monthly' | 'annual' | 'twoyear';

export interface PlatformDefaults {
  prices: { ordering: number; reservations: number; loyalty: number; ticketing: number };
  billingSetupFee: number;
  svc: { rate: number; fix: number; vat: number };
  comm: { ordering: number; ticketing: number; reservations: number; proc: number };
  resFloor: number;
  resCap: number;
  allow: { res: number; ord: number };
  bundle: { 2: number; 3: number };
  multiOrg: number[];
  termDiscount: number;
}

export interface SubscriptionView {
  id: string;
  companyId: string;
  company: string;
  contractHolder: string;
  contractNumber: string | null;
  plan: { modules: Module[]; orgs: number; contract: Contract };
  /** Modules in force right now: ordering always, the rest when in a paid plan (#18 / #88). */
  activeModules?: Module[];
  /** Gated modules off with no history of their own (a new Company): their pages are locked whole. */
  lockedModules?: Module[];
  /** What selling tickets still needs: ticketing in force (plan + billing setup fee) and the Billko key. */
  ticketingSetup?: { ready: boolean; inPlan: boolean; billkoKey: boolean } | null;
  renewalMode: 'automatic' | 'manual';
  status: 'Active' | 'Inactive';
  billingState: 'current' | 'past_due';
  graceUntil: string | null;
  reminderDates: string[];
  startDate: string | null;
  currentPeriodStart: string | null;
  nextDueAt: string | null;
  price: {
    /** The plan's modules with a monthly fee (ticketing excluded). */
    modules?: Module[];
    base: number;
    bundlePct: number;
    afterBundle: number;
    orgs: number;
    perOrgPct: number;
    total: number;
    termPct: number;
    termDiscount: number;
    loweredPct: number;
    calculated: number;
    monthly: number;
    period: number;
    setupFee: number;
    setupFeeDue: number;
    billingSetupPaidAt: string | null;
  };
  effective: {
    prices: { ordering: number; reservations: number; loyalty: number; billing: number };
    comm: { ordering: number; ticketing: number; reservations: number; proc: number };
    svc: { rate: number; fix: number; vat: number };
    allow: { res: number; ord: number };
    /** The Company's own floor & cap, else Price Management (EUR). Cap null or 0 = no cap. */
    resFloor: number;
    resCap: number | null;
  };
  overrides: {
    px: Record<string, number | null>;
    comm: Record<string, number | null>;
    svc: Record<string, number | null>;
    allow: Record<string, number | null>;
  } | null;
  pendingChange: { modules: Module[]; orgs: number; contract: Contract } | null;
  pendingChangeMonthly: number | null;
  pendingUpgrade: { plan: { modules: Module[]; orgs: number }; dueNow: number; monthsLeft: number } | null;
  due: { kind: 'none' | 'first' | 'renewal' | 'upgrade'; amount: number; lines: { label: string; amount: number }[] };
  editable: string[];
  /** Platform tiers stated on the organizer screen. */
  tiers?: { multiOrg: number[]; bundle: Record<string, number>; termDiscount: number };
  /** Set when the subscription is Inactive; unpaid = the grace period ran out (§8). */
  ended?: { at: string | null; unpaid: boolean } | null;
  cardLabel?: string | null;
  automaticAvailable?: boolean;
}

export interface SubscriptionChange {
  _id: string;
  createdAt: string;
  changeTypes: string[];
  actor: { role: string; name: string };
  before: Record<string, unknown>;
  after: Record<string, unknown>;
  monthlyBefore: number | null;
  monthlyAfter: number | null;
  effectiveFrom: string | null;
  reason: string;
  orderNumber: string | null;
}

export interface ChangePreview {
  nowMonthly: number;
  afterMonthly: number;
  loweredPct: number;
  setupFeeDue: number;
  whenCharged: 'first_payment' | 'now' | 'next_due';
  nextDueAt: string | null;
  quote: { monthsLeft: number; dueNow: number; upCharge: number; chargeNow: boolean; setupFee: number; added: Module[] };
  /** The plan on screen, priced like SubscriptionView['price']. */
  price: SubscriptionView['price'];
}

const data = (res: { data?: unknown }) => res?.data;

export const companySubscriptionApi = loyaltyTransactionsApi.injectEndpoints({
  endpoints: (builder) => ({
    getCompanySubscriptions: builder.query<{ items: SubscriptionView[]; meta: { page: number; total: number; totalPages: number } }, Record<string, string | number | undefined>>({
      query: (params) => ({ url: '/admin/company-subscriptions', method: 'GET', params }),
      transformResponse: data as never,
      keepUnusedDataFor: 0,
    }),
    getCompanySubscription: builder.query<SubscriptionView, { isAdmin: boolean; companyId?: string }>({
      query: ({ isAdmin, companyId }) => ({ url: isAdmin ? `/admin/company-subscriptions/${companyId}` : '/organizer/company-subscription', method: 'GET' }),
      transformResponse: data as never,
      keepUnusedDataFor: 0,
    }),
    saveCompanySubscription: builder.mutation<{ subscription: SubscriptionView; needsPayment: boolean }, { isAdmin: boolean; companyId?: string; patch: Record<string, unknown> }>({
      query: ({ isAdmin, companyId, patch }) => ({
        url: isAdmin ? `/admin/company-subscriptions/${companyId}` : '/organizer/company-subscription',
        method: 'PUT',
        body: patch,
      }),
      transformResponse: data as never,
    }),
    previewCompanySubscription: builder.mutation<ChangePreview, { isAdmin: boolean; companyId?: string; patch: Record<string, unknown> }>({
      query: ({ isAdmin, companyId, patch }) => ({
        url: isAdmin ? `/admin/company-subscriptions/${companyId}/preview` : '/organizer/company-subscription/preview',
        method: 'POST',
        body: patch,
      }),
      transformResponse: data as never,
    }),
    payCompanySubscription: builder.mutation<{ paid: boolean; payment_url?: string; amount: number }, { acceptPsa?: boolean }>({
      query: (body) => ({ url: '/organizer/company-subscription/pay', method: 'POST', body }),
      transformResponse: data as never,
    }),
    getSubscriptionPaymentStatus: builder.query<
      { result: 'approved' | 'pending' | 'declined' | 'cancelled'; orderNumber: string; amount: number; kind: string | null; applied: boolean },
      { order: string }
    >({
      query: ({ order }) => ({ url: '/organizer/company-subscription/payment-status', method: 'GET', params: { order } }),
      transformResponse: data as never,
      keepUnusedDataFor: 0,
    }),
    getSubscriptionChangeLog: builder.query<{ rows: SubscriptionChange[] }, { companyId: string }>({
      query: ({ companyId }) => ({ url: `/admin/company-subscriptions/${companyId}/change-log`, method: 'GET' }),
      transformResponse: data as never,
      keepUnusedDataFor: 0,
    }),
    getPriceManagement: builder.query<PlatformDefaults, void>({
      query: () => ({ url: '/admin/company-subscriptions/price-management', method: 'GET' }),
      transformResponse: data as never,
      keepUnusedDataFor: 0,
    }),
    savePriceManagement: builder.mutation<PlatformDefaults, Partial<PlatformDefaults>>({
      query: (body) => ({ url: '/admin/company-subscriptions/price-management', method: 'PUT', body }),
      transformResponse: data as never,
    }),
  }),
});

export const {
  useGetCompanySubscriptionsQuery,
  useGetCompanySubscriptionQuery,
  useSaveCompanySubscriptionMutation,
  usePreviewCompanySubscriptionMutation,
  usePayCompanySubscriptionMutation,
  useGetSubscriptionPaymentStatusQuery,
  useGetSubscriptionChangeLogQuery,
  useGetPriceManagementQuery,
  useSavePriceManagementMutation,
} = companySubscriptionApi;
