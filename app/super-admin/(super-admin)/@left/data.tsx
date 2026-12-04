import {
  ArrowBigUp,
  // Box,
  Building,
  CalendarDays,
  ChartBar,
  ChartColumnBig,
  ChartNoAxesGantt,
  Earth,
  Handshake,
  List,
  ListOrdered,
  ShoppingBasket,
  Tags,
  Ticket,
  TicketSlash,
  User,
  UsersRound,
  FileClock,
  SlidersVertical,
  Volume1,
  ListFilter,
  BadgeInfo,
  ClipboardList,
  ScrollText,
  Terminal,
  Activity,
  AlertTriangle,
  Globe,
} from 'lucide-react';
import { paths } from './paths';

type MenuItem = {
  title: string;
  url?: string;
  icon: any;
  items?: MenuItem[];
};

type MenuGroup = {
  label: string;
  key: string;
  icon: any;
  items?: MenuItem[];
};

export const menuGroups: MenuGroup[] = [
  {
    label: 'Dashboard',
    key: paths.superAdmin.default,
    icon: ChartColumnBig,
  },
  {
    label: 'Org Management',
    key: paths.superAdmin.organizations.list,
    icon: Building,
    items: [
      {
        title: 'Organizations',
        url: paths.superAdmin.organizations.list,
        icon: CalendarDays,
      },
      {
        title: 'Venues',
        url: paths.superAdmin.venue.default,
        icon: CalendarDays,
      },
      {
        title: 'Events',
        url: paths.superAdmin.events.default,
        icon: CalendarDays,
      },
      {
        title: 'Highlights',
        url: paths.superAdmin.hightLight.default,
        icon: CalendarDays,
      },
      {
        title: 'Reviews',
        url: paths.superAdmin.reviews,
        icon: CalendarDays,
      },
      {
        title: 'QR codes',
        url: paths.superAdmin.qrCodes,
        icon: CalendarDays,
      },
      {
        title: 'Updates',
        url: paths.superAdmin.updates,
        icon: CalendarDays,
      },
    ],
  },
  {
    label: 'Menu',
    key: paths.superAdmin.menuList,
    icon: List,
    items: [
      {
        title: 'Menu List',
        url: paths.superAdmin.menuList,
        icon: CalendarDays,
      },
      {
        title: 'Subcategories',
        url: paths.superAdmin.menuSubcategories,
        icon: CalendarDays,
      },
      {
        title: 'Menu Items',
        url: paths.superAdmin.menuItems,
        icon: CalendarDays,
      },
      {
        title: 'Combos',
        url: paths.superAdmin.combos,
        icon: CalendarDays,
      },
      {
        title: 'Discounts',
        url: paths.superAdmin.discounts,
        icon: CalendarDays,
      },
    ],
  },
  {
    label: 'Preset Menu',
    key: paths.superAdmin.presetTypes,
    icon: ClipboardList,
    items: [
      {
        title: 'Preset Types',
        url: paths.superAdmin.presetTypes,
        icon: CalendarDays,
      },
      {
        title: 'Ref Categories',
        url: paths.superAdmin.itemsCategory,
        icon: CalendarDays,
      },
      {
        title: 'Ref Subcategories',
        url: paths.superAdmin.presetSubcategories,
        icon: CalendarDays,
      },
      {
        title: 'Ref Types',
        url: paths.superAdmin.subcategoryTypes,
        icon: CalendarDays,
      },
      {
        title: 'Brands',
        url: paths.superAdmin.brands,
        icon: CalendarDays,
      },
      {
        title: 'Serving',
        url: paths.superAdmin.serving,
        icon: CalendarDays,
      },
      {
        title: 'Diet Tags',
        url: paths.superAdmin.dietTags,
        icon: CalendarDays,
      },
      {
        title: 'Allergens',
        url: paths.superAdmin.allergens,
        icon: CalendarDays,
      },
      {
        title: 'Daypart',
        url: paths.superAdmin.daypart,
        icon: CalendarDays,
      },
    ],
  },
  {
    label: 'Loyalty',
    key: paths.superAdmin.loyalty.default,
    icon: Handshake,
    items: [
      {
        title: 'Dashboard',
        url: paths.superAdmin.loyalty.default,
        icon: Tags,
      },
      // {
      //   title: 'Rewards',
      //   url: paths.superAdmin.rewards,
      //   icon: Tags,
      // },
      {
        title: 'Rewards',
        url: paths.superAdmin.rewardsV2,
        icon: Tags,
      },
      // {
      //   title: 'Streaks',
      //   url: paths.superAdmin.streak,
      //   icon: ListOrdered,
      // },
      {
        title: 'Streaks',
        url: paths.superAdmin.streakV2,
        icon: ListOrdered,
      },
      {
        title: 'Members',
        url: paths.superAdmin.members,
        icon: Tags,
      },
      // {
      //   title: 'Challenges',
      //   url: paths.superAdmin.challenges,
      //   icon: Tags,
      // },
      {
        title: 'Challenges',
        url: paths.superAdmin.challengesV2,
        icon: Tags,
      },
      // {
      //   title: 'Promotions',
      //   url: paths.superAdmin.promotions,
      //   icon: Tags,
      // },
      {
        title: 'Promotions',
        url: paths.superAdmin.promotionsV2,
        icon: Tags,
      },
      // {
      //   title: 'Referrals',
      //   url: paths.superAdmin.referrals,
      //   icon: Tags,
      // },
      {
        title: 'Referrals',
        url: paths.superAdmin.referralsV2,
        icon: Tags,
      },
      // {
      //   title: 'Referral Analytics',
      //   url: paths.superAdmin.referralsAnalytics,
      //   icon: Tags,
      // },
      {
        title: 'Transactions',
        url: paths.superAdmin.transactions.default,
        icon: Tags,
      },
      {
        title: 'Settings',
        url: paths.superAdmin.settings,
        icon: Tags,
      },
    ],
  },
  // {
  //   label: 'Loyalty v2',
  //   key: paths.superAdmin.loyaltyV2.default,
  //   icon: Handshake,
  //   items: [
  //     {
  //       title: 'Rewards v2',
  //       url: paths.superAdmin.rewardsV2,
  //       icon: Tags,
  //     },
  //     {
  //       title: 'Challenges  v2',
  //       url: paths.superAdmin.challengesV2,
  //       icon: Tags,
  //     },
  //     {
  //       title: 'Promotions  v2',
  //       url: paths.superAdmin.promotionsV2,
  //       icon: Tags,
  //     },
  //     {
  //       title: 'Streaks  v2',
  //       url: paths.superAdmin.streakV2,
  //       icon: ListOrdered,
  //     },
  //     {
  //       title: 'Referrals  v2',
  //       url: paths.superAdmin.referralsV2,
  //       icon: Tags,
  //     },
  //   ],
  // },
  {
    label: 'Global Loyalty',
    key: paths.superAdmin.globalLoyalty.default,
    icon: Earth,
    items: [
      {
        title: 'Dashboard',
        url: paths.superAdmin.globalLoyalty.default,
        icon: Tags,
      },
      {
        title: 'Rewards',
        url: paths.superAdmin.globalRewards,
        icon: Tags,
      },
      {
        title: 'Streaks',
        url: paths.superAdmin.globalStreak,
        icon: ListOrdered,
      },
      {
        title: 'Third Party',
        url: paths.superAdmin.thirdParty,
        icon: Tags,
      },
      {
        title: 'Challenges',
        url: paths.superAdmin.globalChallenges,
        icon: Tags,
      },
      {
        title: 'Promotions',
        url: paths.superAdmin.globalPromotions,
        icon: Tags,
      },
      {
        title: 'Referrals',
        url: paths.superAdmin.globalReferrals,
        icon: Tags,
      },
      {
        title: 'Referral Analytics',
        url: paths.superAdmin.globalReferralsAnalytics,
        icon: Tags,
      },
      {
        title: 'Reward category',
        url: paths.superAdmin.rewardCategory,
        icon: ArrowBigUp,
      },
      {
        title: 'Transactions',
        url: paths.superAdmin.globalTransactions.default,
        icon: Tags,
      },
    ],
  },
  {
    label: 'Ticketing',
    key: paths.superAdmin.ticketing,
    icon: Ticket,
    items: [
      {
        title: 'Ticket List',
        url: paths.superAdmin.ticketing,
        icon: CalendarDays,
      },
      {
        title: 'Giveaways',
        url: paths.superAdmin.giveaways,
        icon: CalendarDays,
      },
      {
        title: 'Transactions',
        url: paths.superAdmin.ticketingTransactions,
        icon: ChartBar,
      },
    ],
  },
  {
    label: 'Reservations',
    key: paths.superAdmin.reservation,
    icon: CalendarDays,
    items: [
      // {
      //   title: 'Reservations v1',
      //   url: paths.superAdmin.reservation,
      //   icon: CalendarDays,
      // },
      {
        title: 'Reservations',
        // title: 'Reservations v2',
        url: paths.superAdmin.reservationV2,
        icon: CalendarDays,
      },
      {
        title: 'Reservation Preferences',
        url: paths.superAdmin.reservationPreferences,
        icon: CalendarDays,
      },
      // {
      //   title: 'Calendar view',
      //   url: paths.superAdmin.calendar,
      //   icon: CalendarDays,
      // },
      {
        title: 'Analytics',
        url: paths.superAdmin.analytics,
        icon: ChartBar,
      },
      {
        title: 'Transactions',
        url: paths.superAdmin.reservationTransactions,
        icon: ChartBar,
      },
    ],
  },
  {
    label: 'Pleis Management',
    key: paths.superAdmin.category.default,
    icon: ChartNoAxesGantt,
    items: [
      {
        title: 'Categories',
        url: paths.superAdmin.category.default,
        icon: ChartNoAxesGantt,
      },
      {
        title: 'Tags',
        url: paths.superAdmin.tags.default,
        icon: CalendarDays,
      },
      {
        title: 'Tags Type',
        url: paths.superAdmin.tagType,
        icon: CalendarDays,
      },
      {
        title: 'Venue Types',
        url: paths.superAdmin.venueType.default,
        icon: ChartBar,
      },
      {
        title: 'Browser Control',
        url: paths.superAdmin.browserControl.default,
        icon: ChartBar,
      },
      {
        title: 'Suppliers',
        url: paths.superAdmin.suppliers.default,
        icon: ChartBar,
      },
      {
        title: 'Notification Center',
        url: paths.superAdmin.globalNotification,
        icon: CalendarDays,
      },
      // {
      //   title: 'Notification analytics',
      //   url: paths.superAdmin.globalNotificationAnalytics,
      //   icon: CalendarDays,
      // },
    ],
  },
  {
    label: 'Loyalty Settings',
    key: paths.superAdmin.tiers,
    icon: SlidersVertical,
    items: [
      {
        title: 'Tiers',
        url: paths.superAdmin.tiers,
        icon: CalendarDays,
      },
      {
        title: 'Level Status',
        url: paths.superAdmin.levelStatus,
        icon: ArrowBigUp,
      },
      {
        title: 'Status Badges',
        url: paths.superAdmin.status,
        icon: ArrowBigUp,
      },
    ],
  },
  {
    label: 'In App Ordering',
    key: paths.superAdmin.orderManagement,
    icon: ShoppingBasket,
    items: [
      // {
      //   title: 'Order Management v1',
      //   url: paths.superAdmin.orderManagement,
      //   icon: CalendarDays,
      // },
      {
        title: 'Order Management',
        // title: 'Order Management v2',
        url: paths.superAdmin.orderManagementV2,
        icon: CalendarDays,
      },
      // {
      //   title: 'Menu Management',
      //   url: paths.superAdmin.menuManagement,
      //   icon: CalendarDays,
      // },
      {
        title: 'Analytics',
        url: paths.superAdmin.orderAnalytics,
        icon: CalendarDays,
      },
      {
        title: 'Transactions',
        url: paths.superAdmin.orderTransactions,
        icon: ChartBar,
      },
      // {
      //   title: 'Settings',
      //   url: paths.superAdmin.orderSettings,
      //   icon: CalendarDays,
      // },
      {
        title: 'Settings',
        // title: 'Settings v2',
        url: paths.superAdmin.orderSettingsV2,
        icon: CalendarDays,
      },
    ],
  },
  {
    label: 'User Management',
    key: paths.superAdmin.users.list,
    icon: User,
    items: [
      {
        title: 'Users list',
        url: paths.superAdmin.users.list,
        icon: UsersRound,
      },
      {
        title: 'Pending User List',
        url: paths.superAdmin.users.pendingList,
        icon: UsersRound,
      },
      {
        // title: 'Subscription management',
        title: 'Subscriptions',
        url: paths.superAdmin.subscription,
        icon: UsersRound,
      },
      {
        title: 'Terms of Service',
        url: paths.superAdmin.terms.default,
        icon: UsersRound,
      },
    ],
  },
  // {
  //   label: 'Transaction history',
  //   key: paths.superAdmin.transactionsHistory,
  //   icon: FileClock,
  // },
  {
    label: 'Transactions',
    key: paths.superAdmin.transactionsHistory,
    icon: FileClock,
    items: [
      // Requirement Set v13.8 #1 / #10: one "Transaction list", populated from live Monri data.
      {
        title: 'All Transactions v1',
        url: paths.superAdmin.transactionsHistory,
        icon: UsersRound,
      },
      {
        title: 'All Transactions v2',
        url: paths.superAdmin.transactionsHistoryV2,
        icon: UsersRound,
      },
      // {
      //   title: 'Payouts & batches v1',
      //   url: paths.superAdmin.payoutsBatches,
      //   icon: UsersRound,
      // },
      {
        title: 'Payouts & billing',
        url: paths.superAdmin.payoutsBatchesV2,
        icon: UsersRound,
      },
      // {
      //   title: 'Ticketing history v1',
      //   url: paths.superAdmin.ticketingHistory,
      //   icon: UsersRound,
      // },
      {
        title: 'Ticketing',
        url: paths.superAdmin.ticketingHistoryV2,
        icon: UsersRound,
      },
      // {
      //   title: 'Reservation history v1',
      //   url: paths.superAdmin.reservationHistory,
      //   icon: UsersRound,
      // },
      {
        title: 'Reservation',
        url: paths.superAdmin.reservationHistoryV2,
        icon: UsersRound,
      },
      // {
      //   title: 'Ordering history v1',
      //   url: paths.superAdmin.orderingHistory,
      //   icon: UsersRound,
      // },
      {
        title: 'Ordering',
        url: paths.superAdmin.orderingHistoryV2,
        icon: UsersRound,
      },
      // {
      //   title: 'Loyalty history v1',
      //   url: paths.superAdmin.loyaltyHistory,
      //   icon: UsersRound,
      // },
      {
        title: 'Loyalty',
        url: paths.superAdmin.loyaltyHistoryV2,
        icon: UsersRound,
      },
      {
        title: 'Subscription',
        url: paths.superAdmin.subscriptionHistoryV2,
        icon: UsersRound,
      },
    ],
  },
  // {
  //   label: 'Bundles',
  //   key: paths.superAdmin.bundles,
  //   icon: Box,
  // },
  {
    label: 'Promo codes',
    key: paths.superAdmin.promoCodes,
    icon: TicketSlash,
  },
  {
    label: 'Marketing Requests',
    key: paths.superAdmin.marketingRequests,
    icon: Volume1,
  },
  {
    label: 'Help & Support',
    key: paths.superAdmin.helpSupport,
    icon: BadgeInfo,
  },
  {
    label: 'FAQs',
    key: paths.superAdmin.faqs,
    icon: ListFilter,
  },
  {
    label: 'System Logs',
    key: paths.superAdmin.systemLogs.default,
    icon: ScrollText,
    items: [
      {
        title: 'Live Stream',
        url: paths.superAdmin.systemLogs.default,
        icon: Activity,
      },
      {
        title: 'Access',
        icon: Globe,
        items: [
          {
            title: 'HTTP Requests',
            url: paths.superAdmin.systemLogs.access,
            icon: Globe,
          },
        ],
      },
      {
        title: 'Application',
        icon: Terminal,
        items: [
          {
            title: 'Server Info',
            url: paths.superAdmin.systemLogs.app,
            icon: Terminal,
          },
          {
            title: 'Errors & Warnings',
            url: paths.superAdmin.systemLogs.errors,
            icon: AlertTriangle,
          },
        ],
      },
    ],
  },
  // {
  //   label: 'Giveaways',
  //   key: paths.superAdmin.giveaways,
  //   icon: Gift,
  // },
  // {
  //   label: 'Reviews',
  //   key: paths.superAdmin.reviews,
  //   icon: ThumbsUp,
  // },
  // {
  //   label: 'Notifications',
  //   key: paths.superAdmin.notification.default,
  //   icon: BellRing,
  // },
  // {
  //   label: 'Organizations',
  //   key: paths.superAdmin.organizations.list,
  //   icon: Building,
  // },
  // {
  //   label: 'Events',
  //   key: paths.superAdmin.events.default,
  //   icon: Calendar,
  // },
  // {
  //   label: 'Venue',
  //   key: paths.superAdmin.venue.default,
  //   icon: VenetianMask,
  // },
  // {
  //   label: 'Venue Type',
  //   key: paths.superAdmin.venueType.default,
  //   icon: Layers,
  // },
  // {
  //   label: 'Highlights',
  //   key: paths.superAdmin.hightLight.default,
  //   icon: Highlighter,
  // },
  // {
  //   label: 'Categories',
  //   key: paths.superAdmin.category.default,
  //   icon: List,
  // },

  // {
  //   label: 'QR Codes',
  //   key: paths.superAdmin.qrCodes,
  //   icon: QrCode,
  // },

  // {
  //   label: 'Ticketing',
  //   key: paths.superAdmin.ticketing,
  //   icon: Ticket,
  // },

  // {
  //   label: 'Preset',
  //   key: paths.superAdmin.preset.default,
  //   icon: SlidersHorizontal,
  // },
  // {
  //   label: 'Menu List',
  //   key: paths.superAdmin.menuList,
  //   icon: List,
  // },
  // {
  //   label: 'Items Category',
  //   key: paths.superAdmin.itemsCategory,
  //   icon: Grid2x2Check,
  // },
  // {
  //   label: 'Menu Items',
  //   key: paths.superAdmin.menuItems,
  //   icon: SquareMenu,
  // },
  // {
  //   label: 'Tiers',
  //   key: paths.superAdmin.tiers,
  //   icon: TriangleDashed,
  // },
  // {
  //   label: 'Status',
  //   key: paths.superAdmin.status,
  //   icon: ChartNoAxesColumnIncreasing,
  // },
  // {
  //   label: 'Browser Control',
  //   key: paths.superAdmin.browserControl.default,
  //   icon: Settings,
  // },
  // {
  //   label: 'Tags',
  //   key: paths.superAdmin.tags.default,
  //   icon: Hash,
  // },

  // {
  //   label: 'Supplier',
  //   key: paths.superAdmin.suppliers.default,
  //   icon: Package,
  // },
  // {
  //   label: 'Terms & Conditions',
  //   key: paths.superAdmin.terms.default,
  //   icon: ClipboardPenLine,
  // },
  // {
  //   label: "Marketing Requests",
  //   key: paths.superAdmin.marketing.detault,
  //   icon: Volume1,
  // },
  // {
  //   label: "Transactions",
  //   key: paths.superAdmin.transactions.default,
  //   icon: ArrowRightLeft,
  // items: [
  //     {
  //         title: "Premium Transaction",
  //         url: paths.superAdmin.transactions.premium,
  //         icon: Settings,
  //     },
  //     {
  //         title: "Transaction List",
  //         url: paths.superAdmin.transactions.list, // Example ID
  //         icon: Settings,
  //     }, {
  //         title: "Refund List",
  //         url: paths.superAdmin.transactions.refund, // Example ID
  //         icon: Settings,
  //     }
  // ]
  // },
  // {
  //   label: "Notification",
  //   key: paths.superAdmin.notification.default,
  //   icon: Bell,
  // items: [
  //     {
  //         title: "Overview",
  //         url: paths.superAdmin.notification.overview,
  //         icon: Bell,
  //     },
  //     {
  //         title: "Notification List",
  //         url: paths.superAdmin.notification.list, // Example ID
  //         icon: Bell,
  //     },
  //     {
  //         title: "Create Notification",
  //         url: paths.superAdmin.notification.createUpdate, // Example ID
  //         icon: Bell,
  //     },
  //     {
  //         title: "Create Giveaway",
  //         url: paths.superAdmin.notification.createGiveaway, // Example ID
  //         icon: Bell,
  //     },
  //     {
  //         title: "Create Notification",
  //         url: paths.superAdmin.notification.createNotification, // Example ID
  //         icon: Bell,
  //     }
  // ]
  // },

  // {
  //   label: "Subscription",
  //   key: paths.superAdmin.subscription,
  //   icon: Podcast,
  // },
  // {
  //   label: "Add Support",
  //   key: paths.superAdmin.addSupport,
  //   icon: HeartPlus,
  // },
];
