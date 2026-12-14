import { EligibleTransaction, FiscalizeQueueItem, OrganizerCompany, PayoutStatement } from '../types/types';

export const NEXT_PERIOD_START = '01.07.2026 06:00';
export const DEFAULT_PERIOD_END = '2026-08-11';
export const OFF_APP_COMMISSION_RATE = 0.03;
export const CURRENT_USER = 'Suheer Zahid';
export const INITIAL_SETTLED_FISCALIZED = 1;

export const ORGANIZER_COMPANIES: OrganizerCompany[] = [
  { id: 'cabaret-grupa', name: 'Cabaret Grupa d.o.o.', iban: 'HR12 1001 0051 8630 0016 0', workingDayStart: '06:00' },
  { id: 'nokturno-ugostiteljstvo', name: 'Nokturno Ugostiteljstvo d.o.o.', iban: 'HR76 2402 0061 1000 0000 0', workingDayStart: '05:00' },
  { id: 'alcatraz-events', name: 'Alcatraz Events j.d.o.o.', iban: 'HR45 2340 0091 1100 3344 5', workingDayStart: '07:00' },
];

export const PLEIS_OPERATING_ACCOUNT = {
  beneficiary: 'Pleis operating account',
  iban: 'HR•• operating',
  note: 'locked → operating self-transfer · AddtlRmtInf "Pleis provizija"',
};

const tx = (
  id: string,
  transactionId: string,
  module: EligibleTransaction['module'],
  organizerCompanyId: string,
  organizerNet: number,
  pleisNet: number,
  eligibleAt = '2026-08-11T12:00'
): EligibleTransaction => ({
  id,
  transactionId,
  module,
  organizerCompanyId,
  organizerNet,
  pleisNet,
  eligibleAt,
});

export const INITIAL_ELIGIBLE_TRANSACTIONS: EligibleTransaction[] = [
  tx('elig-1', '69ea9cfff5d388fad95ae7', 'Ticketing', 'cabaret-grupa', 30.0, 2.1),
  tx('elig-2', '69eb630a1168e5d4a1ea5e', 'Ticketing', 'cabaret-grupa', 25.5, 1.8),
  tx('elig-3', '69ec11095d388fad95ae70', 'Ordering', 'cabaret-grupa', 18.2, 1.4),
  tx('elig-4', '69e9ccf15d388fad95ae71', 'Ordering', 'cabaret-grupa', 22.0, 1.6),
  tx('elig-5', '69ed02a15d388fad95ae72', 'Reservation', 'cabaret-grupa', 27.02, 8.7),
  tx('elig-6', '69ed19b25d388fad95ae73', 'Ticketing', 'cabaret-grupa', 21.0, 1.5),
  tx('elig-7', '69ed2fc35d388fad95ae74', 'Ordering', 'cabaret-grupa', 21.0, 1.5),
  tx('elig-8', '69ee01d45d388fad95ae75', 'Ordering', 'nokturno-ugostiteljstvo', 20.0, 2.5),
  tx('elig-9', '69ee12e55d388fad95ae76', 'Ordering', 'nokturno-ugostiteljstvo', 15.4, 2.4),
  tx('elig-10', '69ee23f65d388fad95ae77', 'Ticketing', 'nokturno-ugostiteljstvo', 12.0, 2.61),
  tx('elig-11', '69ee34075d388fad95ae78', 'Reservation', 'nokturno-ugostiteljstvo', 18.0, 2.5),
  tx('elig-12', '69ee45185d388fad95ae79', 'Ordering', 'nokturno-ugostiteljstvo', 10.0, 2.5),
  tx('elig-13', '611904', 'Ordering', 'alcatraz-events', -4.0, 4.0),
  tx('elig-14', '611977', 'Ordering', 'alcatraz-events', -3.5, 3.5),
  tx('elig-15', '612031', 'Ordering', 'alcatraz-events', -2.75, 2.75),
  tx('elig-16', '612088', 'Ordering', 'alcatraz-events', -2.25, 2.25, '2026-08-30T07:00'),
];

export const INITIAL_FISCALIZE_QUEUE: FiscalizeQueueItem[] = [
  { transactionId: '289002', module: 'Ticketing', statement: 'PB-2026-06-30', currentStatus: 'FISCALIZATION_FAILED', pleisNet: 2.23 },
  { transactionId: '512773', module: 'Ordering', statement: 'PB-2026-06-30', currentStatus: 'NOT_FISCALIZED', pleisNet: 2.59 },
];

export const INITIAL_PAYOUT_STATEMENTS: PayoutStatement[] = [
  {
    id: 'pb-2026-06-30',
    code: 'PB-2026-06-30',
    fileName: 'INST.20260630.0001.xml',
    msgId: 'INST202606300001',
    periodStart: '01.06.2026',
    periodEnd: '30.06.2026',
    resolvedEnd: NEXT_PERIOD_START,
    generatedAt: '01.07.2026 09:12',
    generatedBy: 'Tin Manojlović',
    transactionsCount: 179,
    linesCount: 9,
    linesNote: '8 in credit + 1 commission · 4 carried or zero',
    organizerTotal: 12480.2,
    commission: 576.66,
    controlSum: 12992.64,
    status: 'CONFIRMED',
    confirmedAt: '01.07.2026 14:38',
    lines: [
      {
        id: 'l-1',
        kind: 'organizer',
        beneficiary: 'Cabaret Grupa d.o.o.',
        note: '96 transactions',
        iban: 'HR12 1001 0051 8630 0016 0',
        transactionsCount: 96,
        amount: 8120.6,
      },
      {
        id: 'l-2',
        kind: 'organizer',
        beneficiary: 'Nokturno Ugostiteljstvo d.o.o.',
        note: '47 transactions',
        iban: 'HR76 2402 0061 1000 0000 0',
        transactionsCount: 35,
        amount: 2859.6,
      },
      ...Array.from({ length: 6 }, (_, index) => ({
        id: `l-credit-${index}`,
        kind: 'organizer' as const,
        beneficiary: `Demo organizer ${index + 1}`,
        note: '2 transactions',
        iban: '—',
        transactionsCount: 2,
        amount: 250,
      })),
      ...Array.from({ length: 3 }, (_, index) => ({
        id: `l-zero-${index}`,
        kind: 'carried' as const,
        beneficiary: `Demo organizer ${index + 7}`,
        note: 'Zero position',
        iban: null,
        transactionsCount: index === 0 ? 2 : 1,
        amount: 0,
      })),
      {
        id: 'l-3',
        kind: 'commission',
        beneficiary: PLEIS_OPERATING_ACCOUNT.beneficiary,
        note: PLEIS_OPERATING_ACCOUNT.note,
        iban: PLEIS_OPERATING_ACCOUNT.iban,
        transactionsCount: null,
        amount: 512.44,
      },
      {
        id: 'l-4',
        kind: 'carried',
        beneficiary: 'Alcatraz Events j.d.o.o.',
        note: '32 transactions · Negative position carried forward',
        iban: null,
        transactionsCount: 32,
        amount: -64.22,
      },
    ],
    transactions: [],
  },
  {
    id: 'pb-2026-05-31',
    code: 'PB-2026-05-31',
    fileName: null,
    msgId: null,
    periodStart: '01.05.2026',
    periodEnd: '31.05.2026',
    resolvedEnd: '01.06.2026 06:00',
    generatedAt: '01.06.2026 09:05',
    generatedBy: 'Tin Manojlović',
    transactionsCount: 1,
    linesCount: 0,
    linesNote: '0 in credit · no commission line · 1 carried or zero',
    organizerTotal: 0,
    commission: null,
    controlSum: null,
    pleisFunding: 101,
    status: 'CONFIRMED',
    confirmedAt: '01.06.2026 09:40',
    lines: [
      {
        id: 'may-carry',
        kind: 'carried',
        beneficiary: 'Cabaret Grupa d.o.o.',
        note: 'Order of €100.00 refunded after payout · negative position carried forward',
        iban: null,
        transactionsCount: 1,
        amount: -96.5,
      },
      {
        id: 'may-funding',
        kind: 'funding',
        beneficiary: 'Operating → locked account',
        note: 'Transferred before confirming the statement',
        iban: null,
        transactionsCount: null,
        amount: 101,
      },
    ],
    transactions: [],
  },
];
