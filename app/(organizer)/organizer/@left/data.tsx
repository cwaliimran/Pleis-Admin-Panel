import type { LucideIcon } from 'lucide-react';
import {
  Box,
  Building,
  Calendar,
  CalendarDays,
  ChartBar,
  ChartColumnBig,
  CreditCard,
  FileClock,
  // Grid2x2Check,
  Handshake,
  List,
  ListOrdered,
  Podcast,
  Scale,
  ShoppingBasket,
  Tags,
  TicketSlash,
  Volume1,
} from 'lucide-react';
import { paths } from './paths';

type MenuItem = {
  title: string;
  url?: string;
  icon?: LucideIcon;
  items?: MenuItem[];
};

type MenuGroup = {
  label: string;
  key: string;
  icon?: LucideIcon;
  items?: MenuItem[];
};

// const isDev = process.env.NEXT_PUBLIC_NODE_ENV === 'development';

export const menuGroups: MenuGroup[] = [
  {
    label: 'Dashboard',
    key: paths.organizer.dashboard,
    icon: ChartColumnBig,
  },
  {
    label: 'Org Management',
    key: paths.organizer.organizations.list,
    icon: Building,
    items: [
      {
        title: 'Organizations',
        url: paths.organizer.organizations.list,
        icon: CalendarDays,
      },
      {
        title: 'Venues',
        url: paths.organizer.venue.default,
        icon: CalendarDays,
      },
      {
        title: 'Events',
        url: paths.organizer.events.list,
        icon: CalendarDays,
      },
      {
        title: 'Reviews',
        url: paths.organizer.reviews,
        icon: CalendarDays,
      },
      {
        title: 'QR codes',
        url: paths.organizer.qrCodes,
        icon: CalendarDays,
      },
      {
        title: 'Updates',
        url: paths.organizer.updates,
        icon: CalendarDays,
      },
    ],
  },
  {
    label: 'Menu',
    key: paths.organizer.menuList,
    icon: List,
    items: [
      {
        title: 'Menu List',
        url: paths.organizer.menuList,
        icon: CalendarDays,
      },
      {
        title: 'Subcategories',
        url: paths.organizer.menuSubcategories,
        icon: CalendarDays,
      },
      {
        title: 'Menu Items',
        url: paths.organizer.menuItems,
        icon: CalendarDays,
      },
      {
        title: 'Combos',
        url: paths.organizer.combos,
        icon: CalendarDays,
      },
      {
        title: 'Discounts',
        url: paths.organizer.discounts,
        icon: CalendarDays,
      },
    ],
  },
  {
    label: 'Loyalty',
    key: paths.organizer.loyalty.default,
    icon: Handshake,
    items: [
      {
        title: 'Loyalty Dashboard',
        url: paths.organizer.loyalty.default,
        icon: Tags,
      },
      {
        title: 'Rewards',
        url: paths.organizer.rewardsV2,
        icon: Tags,
      },
      {
        title: 'Streaks',
        url: paths.organizer.streakV2,
        icon: ListOrdered,
      },
      {
        title: 'Members',
        url: paths.organizer.members,
        icon: Tags,
      },
      {
        title: 'Challenges',
        url: paths.organizer.challengesV2,
        icon: Tags,
      },
      {
        title: 'Promotions',
        url: paths.organizer.promotionsV2,
        icon: Tags,
      },
      {
        title: 'Referrals',
        url: paths.organizer.referralsV2,
        icon: Tags,
      },
      // {
      //   title: 'Referrals Analytics',
      //   url: paths.organizer.referralsAnalytics,
      //   icon: Tags,
      // },
      {
        title: 'Transactions',
        url: paths.organizer.loyaltyHistoryV2,
        icon: Tags,
      },
      {
        title: 'Settings',
        url: paths.organizer.settings,
        icon: Tags,
      },
    ],
  },

  {
    label: 'Ticketing',
    key: paths.organizer.ticketing,
    icon: List,
    items: [
      {
        title: 'Ticket List',
        url: paths.organizer.ticketing,
        icon: CalendarDays,
      },
      {
        title: 'Giveaways',
        url: paths.organizer.giveaways,
        icon: CalendarDays,
      },
      {
        title: 'Transactions',
        url: paths.organizer.ticketingHistoryV2,
        icon: CalendarDays,
      },
    ],
  },

  {
    label: 'Reservations',
    key: paths.organizer.reservation,
    icon: CalendarDays,
    items: [
      {
        title: 'Reservations',
        url: paths.organizer.reservationV2,
        icon: CalendarDays,
      },
      {
        title: 'Reservation Preferences',
        url: paths.organizer.reservationPreferences,
        icon: CalendarDays,
      },
      // {
      //   title: 'Calendar view',
      //   url: paths.organizer.reservationCalendar,
      //   icon: CalendarDays,
      // },
      {
        title: 'Analytics',
        url: paths.organizer.reservationAnalytics,
        icon: ChartBar,
      },
      {
        title: 'Transactions',
        url: paths.organizer.reservationHistoryV2,
        icon: ChartBar,
      },
    ],
  },

  {
    label: 'In App Ordering',
    key: paths.organizer.orderManagement,
    icon: ShoppingBasket,
    items: [
      {
        title: 'Order Management',
        url: paths.organizer.orderManagementV2,
        icon: CalendarDays,
      },
      // {
      //   title: 'Menu Management',
      //   url: paths.organizer.menuManagement,
      //   icon: CalendarDays,
      // },
      {
        title: 'Analytics',
        url: paths.organizer.orderAnalytics,
        icon: CalendarDays,
      },
      {
        title: 'Transactions',
        url: paths.organizer.orderingHistoryV2,
        icon: ChartBar,
      },
      {
        title: 'Settings',
        url: paths.organizer.orderSettingsV2,
        icon: CalendarDays,
      },
    ],
  },

  {
    label: 'User List',
    key: paths.organizer.users.list,
    icon: Calendar,
  },
  {
    label: 'Transactions',
    key: paths.organizer.transactionsHistoryV2,
    icon: FileClock,
    items: [
      { title: 'All transactions', url: paths.organizer.transactionsHistoryV2 },
      { title: 'Ticketing', url: paths.organizer.ticketingHistoryV2 },
      { title: 'Reservations', url: paths.organizer.reservationHistoryV2 },
      { title: 'Ordering', url: paths.organizer.orderingHistoryV2 },
      { title: 'Loyalty', url: paths.organizer.loyaltyHistoryV2 },
    ],
  },
  {
    label: 'Payments',
    key: paths.organizer.subscription,
    icon: CreditCard,
    items: [
      { title: 'Subscription', url: paths.organizer.subscription, icon: Podcast },
      { title: 'Subscription Transactions', url: paths.organizer.subscriptionHistoryV2, icon: Podcast },
    ],
  },
  {
    label: 'Bundles',
    key: paths.organizer.bundles,
    icon: Box,
  },
  {
    label: 'Promo codes',
    key: paths.organizer.promoCodes,
    icon: TicketSlash,
  },
  {
    label: 'Marketing Requests',
    key: paths.organizer.marketingRequests,
    icon: Volume1,
  },
  // PLEIS Legal spec 1.5 / Requirement Set #101: Partner Dashboard → Legal.
  {
    label: 'Legal',
    key: paths.organizer.legal,
    icon: Scale,
  },
];
