export const API_ROUTES = {
  // ── AUTH ROUTES (Authentication & Public) ───────────────────────────────
  CHECK_EMAIL_EXISTS: `/auth/check-email-exists`,
  REGISTER: `/auth/register`,
  SOCIAL_AUTH: `/auth/social-auth`,
  LOGIN: `/auth/login`,
  RESEND_OTP: `/auth/link/send-password-reset`,
  VERIFY_OTP: `/auth/verify-otp/email`,
  RESET_PASSWORD: `/auth/link/reset-password`,
  RESUME_ACCOUNT: `/auth/resume-account`,
  CHANGE_PASSWORD: `/auth/change-password`,

  TWO_FACTOR_AUTH_SETUP: `/admin/users/twofa/setup`,
  TWO_FACTOR_AUTH_CONFIRM: `/admin/users/twofa/confirm`,
  TWO_FACTOR_AUTH_DISABLE: `/admin/users/twofa/disable`,

  ORGANIZER_TWO_FACTOR_AUTH_SETUP: `/organizer/users/twofa/setup`,
  ORGANIZER_TWO_FACTOR_AUTH_CONFIRM: `/organizer/users/twofa/confirm`,
  ORGANIZER_TWO_FACTOR_AUTH_DISABLE: `/organizer/users/twofa/disable`,

  UPDATE_TERMS: (id: string) => `/organizer/users/${id}`,

  // ── SIMPLE / USER ROUTES ───────────────────────────────────
  TERMSANDCONDITION: `/settings/terms-conditions`,
  TERMSANDCONDITION_CUSTOMER: `/settings/customer-terms-conditions`,
  TERMSANDCONDITION_PRIVACY_POLICY: `/settings/privacy-policy`,
  CREATE_SETTINGS: `/settings/create`,
  TERMSANDCONDITION_BY_ID: (id: string) => `/settings/update/${id}`,

  SUPPLIERS_GLOABAL: `/suppliers/global`,

  VENUES: `/venues`,
  VENUES_BY_ID: (id: string) => `/venues/${id}`,

  ORGANIZATION: `/organizer/organizations`,
  ORGANIZATION_BY_ID: (id: string) => `/organizer/organizations/${id}`,

  ORGANIZATION_ALL: `/organizer/organizations/all`,

  UPDATES: `/organizer/updates`,
  UPDATES_BY_ID: (id: string) => `/organizer/updates/${id}`,
  GET_EVENT_BY_MULTIPLE_ORGANIZATION: `/organizer/updates/events`,

  ORGANIZER_GENERAL_ORGANIZATIONS: `/organizer/general/organizations`,
  ORGANIZER_GENERAL_EVENTS: `/organizer/general/events`,
  ORGANIZER_GENERAL_CATEGORIES: `/organizer/general/categories`,
  ORGANIZER_GENERAL_TIERS: `/organizer/general/tiers`,
  ORGANIZER_GENERAL_MENU: `/organizer/general/menu`,
  ORGANIZER_GENERAL_MENU_ITEM: `/organizer/general/menu-item`,
  ORGANIZER_GENERAL_TICKETS: `/organizer/general/ticketing`,
  ORGANIZER_GENERAL_MENU_ITEM_CATEGORIES: `/organizer/general/menu-item-categories`,
  ORGANIZER_GENERAL_REWARDS: `/organizer/general/loyalty/rewards`,
  ORGANIZER_GENERAL_PRESETS: `/organizer/general/presets`,
  ORGANIZER_GENERAL_VENUE: `/organizer/general/venue`,

  USER_LIST: `/users`,
  USER_LIST_BY_ID: (id: string) => `/users/${id}`,
  PENDING_USER_LIST_BY_ID: (id: string) => `/users/${id}`,

  HIGHLIGHT_LIST: `/highlights`,
  HIGHLIGHT_LIST_BY_ID: (id: string) => `/highlights/${id}`,

  EVENTS: `/events`,
  EVENTS_BY_ID: (id: string) => `/events/${id}`,

  PRESET: `/menu/presets`,
  PRESET_BY_ID: (id: string) => `/menu/presets/${id}`,

  MENU_CATEGORIES: `/menu/categories`,
  MENU_CATEGORIES_BY_ID: (id: string) => `/menu/categories/${id}`,

  MENU: `/menu`,
  MENU_BY_ID: (id: string) => `/menu/${id}`,
  MENU_DUPLICATE_BY_ID: (id: string) => `/menu/duplicate/${id}`,

  MENU_ITEMS: `/menu/items`,
  MENU_ITEMS_BY_ID: (id: string) => `/menu/items/${id}`,

  LOYALTY_REWARDS: `/loyalty/rewards`,
  LOYALTY_REWARDS_BY_ID: (id: string) => `/loyalty/rewards/${id}`,

  LOYALTY_PROMOTION: `/loyalty/promotions`,
  LOYALTY_PROMOTION_BY_ID: (id: string) => `/loyalty/promotions/${id}`,

  ORGANIZER_REVIEWS: `/organizer/reviews`,

  LOYALTY_CHALLENGE: `/loyalty/challenges`,
  LOYALTY_CHALLENGE_BY_ID: (id: string) => `/loyalty/challenges/${id}`,

  ORGANIZER_GIVEAWAYS: `/organizer/giveaways`,
  ORGANIZER_GIVEAWAYS_WINNERS: `/organizer/giveaways/winners`,
  ORGANIZER_GIVEAWAYS_BY_ID: (id: string) => `/organizer/giveaways/${id}`,
  ORGANIZER_GIVEAWAYS_EVENTS: `/organizer/giveaways/events`,
  ORGANIZER_GIVEAWAYS_EVENTS_TICKETS: `/organizer/giveaways/tickets`,

  GET_ORGANIZER_SUBSCRIPTION: `/organizer/subscriptions`,
  GET_ORGANIZER_OWN_SUBSCRIPTION: `/organizer/subscriptions/user`,
  MONRI_WEB_PAY_SESSION: `/app/payments/monri/web-pay-session`,
  // UPDATE_ORGANIZER_SUBSCRIPTION_BY_ID: (id: string) => `/organizer/subscriptions/${id}`,

  // ── ADMIN ROUTES ─────────────────────────────────

  ADMIN_RESERVATION_CALENDAR: `/admin/reservations/calendar`,
  /** Backend spelling — `calender`, not `calendar`. Kept verbatim. */
  ADMIN_RESERVATION_CALENDAR_V2: `/admin/reservations/v2/calender`,
  ADMIN_RESERVATION_COPY: `/admin/reservations/copy`,
  ADMIN_RESERVATION_COPY_SLOTS: `/admin/reservations/copy-slots`,
  ADMIN_RESERVATION_CHANGE_TIMING: `/admin/reservations/change-timing`,

  ORGANIZER_RESERVATION_CALENDAR: `/organizer/reservations/calendar`,
  ORGANIZER_RESERVATION_CALENDAR_V2: `/organizer/reservations/v2/calender`,
  ORGANIZER_RESERVATION_COPY: `/organizer/reservations/copy`,
  ORGANIZER_RESERVATION_COPY_SLOTS: `/organizer/reservations/copy-slots`,
  ORGANIZER_RESERVATION_CHANGE_TIMING: `/organizer/reservations/change-timing`,

  ADMIN_ORGANIZATION: `/admin/organizations`,
  ADMIN_ORGANIZATION_ALL: `/admin/organizations/all`,
  ADMIN_ORGANIZATION_BY_ID: (id: string) => `/admin/organizations/${id}`,
  /** v2 update — carries the nested `inAppOrderingSettings` subtree. */
  ADMIN_ORGANIZATION_V2_BY_ID: (id: string) => `/admin/organizations/v2/${id}`,
  ORGANIZER_ORGANIZATION_V2_BY_ID: (id: string) => `/organizer/organizations/v2/${id}`,
  ADMIN_ORGANIZATION_BY_COMPANY_ORGANIZER: (id: string) => `/admin/organizations/names/by-company-organizer/${id}`,
  ADMIN_ORGANIZATION_NOTIFICATIONS_BY_ID: (id: string) => `/admin/organizations/${id}/notifications`,
  ORGANIZER_ORGANIZATION_NOTIFICATIONS_BY_ID: (id: string) => `/organizer/organizations/${id}/notifications`,

  // ── RESERVATION OCCASIONS ───────────────────────────────────────────────
  // Scoped by `?organization=` on read, by body on create.
  ADMIN_OCCASIONS: `/admin/occasion`,
  ADMIN_OCCASION_BY_ID: (id: string) => `/admin/occasion/${id}`,

  ORGANIZER_OCCASIONS: `/organizer/occasion`,
  ORGANIZER_OCCASION_BY_ID: (id: string) => `/organizer/occasion/${id}`,

  // ── RESERVATION PREFERENCES ─────────────────────────────────────────────
  // One document per organization. GET scopes by `?organization=`; the PUT
  // is an upsert keyed by organization id in the path, so it also creates
  // the document the first time an organization is saved.
  ADMIN_RESERVATION_PREFERENCES: `/admin/reservation-preferences`,
  ADMIN_RESERVATION_PREFERENCES_BY_ORGANIZATION: (organizationId: string) => `/admin/reservation-preferences/${organizationId}`,

  ORGANIZER_RESERVATION_PREFERENCES: `/organizer/reservation-preferences`,
  ORGANIZER_RESERVATION_PREFERENCES_BY_ORGANIZATION: (organizationId: string) => `/organizer/reservation-preferences/${organizationId}`,

  // ── RESERVATION TYPES ───────────────────────────────────────────────────
  // Paginated. GET scopes by `?organization=`, create carries it in the body;
  // update and delete address the record by id.
  ADMIN_RESERVATION_TYPES: `/admin/reservation-types`,
  ADMIN_RESERVATION_TYPE_BY_ID: (id: string) => `/admin/reservation-types/${id}`,

  ORGANIZER_RESERVATION_TYPES: `/organizer/reservation-types`,
  ORGANIZER_RESERVATION_TYPE_BY_ID: (id: string) => `/organizer/reservation-types/${id}`,

  // ── IN-APP ORDERING SETTINGS ────────────────────────────────────────────
  // One document per organization holding every sub-setting.
  // GET scopes by `?organization=`, PUT carries it in the body.
  ADMIN_ORDERING_SETTINGS: `/admin/in-app-ordering/settings`,
  ORGANIZER_ORDERING_SETTINGS: `/organizer/in-app-ordering/settings`,

  // ── DELIVERY OPTIONS (in-app ordering settings) ─────────────────────────
  ADMIN_DELIVERY_OPTIONS: (organizationId: string) => `/admin/organizations/${organizationId}/delivery-options`,
  ADMIN_DELIVERY_OPTION_BY_ID: (organizationId: string, id: string) => `/admin/organizations/${organizationId}/delivery-options/${id}`,

  ORGANIZER_DELIVERY_OPTIONS: (organizationId: string) => `/organizer/organizations/${organizationId}/delivery-options`,
  ORGANIZER_DELIVERY_OPTION_BY_ID: (organizationId: string, id: string) => `/organizer/organizations/${organizationId}/delivery-options/${id}`,

  ADMIN_NOTIFICATIONS: `/admin/notifications`,
  ADMIN_NOTIFICATIONS_GET_ALL: `/admin/notifications/all`,
  ADMIN_NOTIFICATIONS_BY_ID: (id: string) => `/admin/notifications/${id}`,
  ADMIN_NOTIFICATION_ANALYTICS: `/admin/notifications/notification-analytics`,
  ADMIN_GET_ALL_ORGANIZATIONS: `/admin/notifications/organizations`,
  ADMIN_GET_ALL_EVENTS: `/admin/notifications/events`,
  ADMIN_GET_ALL_INTEREST_TAGS: `/admin/notifications/tags`,

  ADMIN_ORDER_MANAGEMENT_GET: `/admin/in-app-ordering/ordermanagement`,
  ADMIN_ORDER_MANAGEMENT_UPDATE: (id: string) => `/admin/in-app-ordering/ordermanagement/${id}`,
  ADMIN_ORDER_MANAGEMENT_STATUS: `/admin/in-app-ordering/ordermanagement/update`,
  ADMIN_ORDER_MANAGEMENT_STATUS_BY_ID: (id: string) => `/admin/in-app-ordering/ordermanagement/update/${id}`,
  ADMIN_ORDER_MANAGEMENT_UPDATE_ORDER: (id: string) => `/admin/in-app-ordering/ordermanagement/update-order/${id}`,

  ORGANIZER_ORDER_MANAGEMENT_GET: `/organizer/in-app-ordering/ordermanagement`,
  ORGANIZER_ORDER_MANAGEMENT_UPDATE: (id: string) => `/organizer/in-app-ordering/ordermanagement/${id}`,
  ORGANIZER_ORDER_MANAGEMENT_STATUS: `/organizer/in-app-ordering/ordermanagement/update`,
  ORGANIZER_ORDER_MANAGEMENT_STATUS_BY_ID: (id: string) => `/organizer/in-app-ordering/ordermanagement/update/${id}`,
  ORGANIZER_ORDER_MANAGEMENT_UPDATE_ORDER: (id: string) => `/organizer/in-app-ordering/ordermanagement/update-order/${id}`,

  APP_MENU_ITEMS_V2: `/app/menu/items/v2`,

  ADMIN_MENU_MANAGEMENT_GET: `/admin/in-app-ordering/menu-management`,
  ADMIN_MENU_MANAGEMENT_CATEGORIES: `/admin/in-app-ordering/menu-management/menu-item-categories`,
  ADMIN_GET_MENU_ITEMS_BY_ORG: `/admin/in-app-ordering/menu-management/menu-items`,
  ADMIN_MENU_MANAGEMENT_CREATE_SALE: `/admin/in-app-ordering/menu-management/sale`,
  ADMIN_ADD_LIMITED_TIME_ITEMS: `/admin/in-app-ordering/menu-management/limited-time`,
  ADMIN_GET_SALE_ITEMS: `/admin/in-app-ordering/menu-management/sale`,
  ADMIN_DELETE_SALE_ITEM_BY_ID: (id: string) => `/admin/in-app-ordering/menu-management/sale/${id}`,

  ORGANIZER_MENU_MANAGEMENT_GET: `/organizer/in-app-ordering/menu-management`,
  ORGANIZER_MENU_MANAGEMENT_CATEGORIES: `/organizer/in-app-ordering/menu-management/menu-item-categories`,
  ORGANIZER_GET_MENU_ITEMS_BY_ORG: `/organizer/in-app-ordering/menu-management/menu-items`,
  ORGANIZER_MENU_MANAGEMENT_CREATE_SALE: `/organizer/in-app-ordering/menu-management/sale`,
  ORGANIZER_ADD_LIMITED_TIME_ITEMS: `/organizer/in-app-ordering/menu-management/limited-time`,
  ORGANIZER_GET_SALE_ITEMS: `/organizer/in-app-ordering/menu-management/sale`,
  ORGANIZER_DELETE_SALE_ITEM_BY_ID: (id: string) => `/organizer/in-app-ordering/menu-management/sale/${id}`,

  // ADMIN_MENU_MANAGEMENT_LIMITED_TIME: `/admin/in-app-ordering/menu-management/limited-time`,
  // ADMIN_MENU_MANAGEMENT_UPDATE: (id: string) => `/admin/menu/items/${id}`,

  ADMIN_UPDATES: `/admin/updates`,
  ADMIN_UPDATES_BY_ID: (id: string) => `/admin/updates/${id}`,

  ADMIN_FAQS: `/admin/faqs`,
  ADMIN_FAQS_BY_ID: (id: string) => `/admin/faqs/${id}`,

  ADMIN_SYSTEM_LOGS: `/admin/system-logs`,
  ADMIN_SYSTEM_LOGS_FILES: `/admin/system-logs/files`,

  ADMIN_HELP_SUPPORT: `/admin/support`,
  ADMIN_HELP_SUPPORT_BY_ID: (id: string) => `/admin/support/${id}`,

  // ADMIN_REVIEWS: `/admin/reviews`,
  ADMIN_REVIEWS: (userType: string) => (userType === 'super-admin' ? '/admin/reviews' : '/organizer/reviews'),
  ADMIN_REVIEWS_BY_ID: (id: string) => `/admin/reviews/${id}`,

  ADMIN_TAG_TYPE: `/admin/tags-types`,
  ADMIN_TAG_TYPE_BY_ID: (id: string) => `/admin/tags-types/${id}`,

  ADMIN_QR_CODE: `/admin/qr-code`,
  ADMIN_QR_CODE_BY_ID: (id: string) => `/admin/qr-code/${id}`,

  ORGANIZER_QR_CODE: `/organizer/qr-code`,
  ORGANIZER_QR_CODE_BY_ID: (id: string) => `/organizer/qr-code/${id}`,

  ADMIN_GIVEAWAYS: `/admin/giveaways`,
  ADMIN_GIVEAWAYS_WINNERS: `/admin/giveaways/winners`,
  ADMIN_GIVEAWAYS_BY_ID: (id: string) => `/admin/giveaways/${id}`,
  ADMIN_GIVEAWAYS_EVENTS: `/admin/giveaways/events`,

  ADMIN_USERS_SUBSCRIPTION: `/admin/subscriptions/users`,
  ADMIN_DELETE_USERS_SUBSCRIPTION_BY_ID: (id: string) => `/admin/subscriptions/${id}`,
  ADMIN_UPDATE_USERS_SUBSCRIPTION_BY_ID: (userId: string) => `/admin/subscriptions/users/${userId}`,

  ADMIN_SUBSCRIPTION_PRICING: `/admin/subscriptions`,
  ADMIN_UPDATE_SUBSCRIPTION_PRICING_BY_ID: (id: string) => `/admin/subscriptions/${id}`,

  ADMIN_DASHBOARD: `/admin/dashboard`,
  ADMIN_LOYALTY_DASHBOARD: `/admin/loyalty/dashboard`,
  ADMIN_GLOBAL_LOYALTY_DASHBOARD: `/admin/global-loyalty/dashboard`,

  ORGANIZER_DASHBOARD: `/organizer/dashboard`,
  ORGANIZER_LOYALTY_DASHBOARD: `/organizer/loyalty/dashboard`,

  ADMIN_EVENTS: `/admin/events`,
  ADMIN_EVENTS_BY_ID: (id: string) => `/admin/events/${id}`,
  UPDATE_ADMIN_EVENTS_BY_ID_AND_SCOPE: (id: string, scope: string) => `/admin/events/${id}?scope=${scope}`,
  DELETE_ADMIN_EVENTS_BY_ID_AND_SCOPE: (id: string, scope: string) => `/admin/events/${id}?scope=${scope}`,

  ADMIN_EVENTS_ANALYTICS: `/admin/events-analytics`,
  ADMIN_EVENTS_ANALYTICS_BY_ID: (id: string) => `/admin/events/${id}/analytics`,
  ADMIN_EVENTS_TICKETS_ANALYTICS_BY_ID: (id: string) => `/admin/events/${id}/tickets-analytics`,
  ADMIN_EVENTS_NOTIFICATIONS_BY_ID: (id: string) => `/admin/events/${id}/notifications`,
  ADMIN_EVENTS_FEEDBACK_BY_ID: (id: string) => `/admin/events/${id}/ratting`,
  ADMIN_EVENTS_BY_COMPANY_ORGANIZER: (companyOrganizerId: string) => `/admin/events/companyOrganizer/${companyOrganizerId}`,
  ADMIN_EVENTS_BY_ORGANIZATION: (organizationId: string) => `/admin/events/organization/${organizationId}`,

  ORGANIZER_EVENTS: `/organizer/events`,
  ORGANIZER_EVENTS_BY_ID: (id: string) => `/organizer/events/${id}`,
  UPDATE_ORGANIZER_EVENTS_BY_ID_AND_SCOPE: (id: string, scope: string) => `/organizer/events/${id}?scope=${scope}`,
  DELETE_ORGANIZER_EVENTS_BY_ID_AND_SCOPE: (id: string, scope: string) => `/organizer/events/${id}?scope=${scope}`,

  ORGANIZER_EVENTS_ANALYTICS: `/organizer/events-analytics`,
  ORGANIZER_EVENTS_ANALYTICS_BY_ID: (id: string) => `/organizer/events/${id}/analytics`,
  ORGANIZER_EVENTS_TICKETS_ANALYTICS_BY_ID: (id: string) => `/organizer/events/${id}/tickets-analytics`,
  ORGANIZER_EVENTS_NOTIFICATIONS_BY_ID: (id: string) => `/organizer/events/${id}/notifications`,
  ORGANIZER_EVENTS_FEEDBACK_BY_ID: (id: string) => `/organizer/events/${id}/ratting`,
  ORGANIZER_EVENTS_BY_COMPANY_ORGANIZER: (companyOrganizerId: string) => `/organizer/events/companyOrganizer/${companyOrganizerId}`,
  ORGANIZER_EVENTS_BY_ORGANIZATION: (organizationId: string) => `/organizer/events/organization/${organizationId}`,

  UPDATE_ADMIN_EVENTS_BY_ID: (id: string) => `/admin/events/${id}`,

  ADMIN_VENUES: `/admin/venues`,
  ADMIN_VENUES_BY_COMPANY_ORGANIZER: `/admin/venues/title`,
  ORGANIZER_VENUES_BY_COMPANY_ORGANIZER: `/organizer/venues/title`,
  ADMIN_VENUES_BY_ID: (id: string) => `/admin/venues/${id}`,

  ORGANIZER_VENUES: `/organizer/venues`,
  ORGANIZER_VENUES_BY_ID: (id: string) => `/organizer/venues/${id}`,

  ADMIN_BUNDLES: `/admin/bundles`,
  ADMIN_BUNDLES_BY_ID: (id: string) => `/admin/bundles/${id}`,

  ORGANIZER_BUNDLES: `/organizer/bundles`,
  ORGANIZER_BUNDLES_BY_ID: (id: string) => `/organizer/bundles/${id}`,

  CREATE_MARKETING_REQUEST: `/organizer/marketing`,
  MARKETING_REQUEST: (userType: string) => (userType === 'super-admin' ? '/admin/marketing' : '/organizer/marketing'),

  MARKETING_REQUEST_BY_ID: (id: string) => `/admin/marketing/${id}`,
  MARKETING_REQUEST_BY_ID_UPDATE: (id: string, status: string) => `/admin/marketing/${id}?status=${status || ''}`,

  ADMIN_GLOBAL_REWARD_CATEGORIES: `/admin/global-loyalty/reward-categories`,
  ADMIN_GLOBAL_REWARD_CATEGORIES_MINI: `/admin/global-loyalty/reward-categories/summary`,
  ADMIN_GLOBAL_REWARD_CATEGORIES_BY_ID: (id: string) => `/admin/global-loyalty/reward-categories/${id}`,

  ADMIN_GLOBAL_LOYALTY_STATUS_LEVEL: `/admin/global-loyalty/status-levels`,
  ADMIN_GLOBAL_LOYALTY_STATUS_LEVEL_BY_ID: (id: string) => `/admin/global-loyalty/status-levels/${id}`,

  ADMIN_GLOBAL_LOYALTY_AWARD_POINTS: `/admin/global-loyalty/club-members/award-points`,

  ORGANIZER_VENUES_TYPES: `/organizer/venue-types`,
  ORGANIZER_VENUES_TYPE_BY_ID: (id: string) => `/organizer/venue-types/${id}`,

  VENUES_TYPES: `/admin/venue-types`,
  VENUES_TYPE_By_ID: (id: string) => `/admin/venue-types/${id}`,

  ADMIN_HIGHLIGHT_LIST: `/admin/highlights`,
  ADMIN_HIGHLIGHT_LIST_BY_ID: (id: string) => `/admin/highlights/${id}`,

  ORGANIZER_HIGHLIGHT_LIST: `/organizer/highlights`,
  ORGANIZER_HIGHLIGHT_LIST_BY_ID: (id: string) => `/organizer/highlights/${id}`,

  CATEGORIES: `/admin/categories`,
  CATEGORIES_BY_ID: (id: string) => `/admin/categories/${id}`,

  LOYALTY_LISTINGS: `/admin/loyalty/listings`,
  ADMIN_REQUEST_LOYALTY_CLUBS: `/admin/loyalty/club-collaborations`,
  GET_ADMIN_REQUEST_LOYALTY_CLUBS: (companyOrganizer: string) => `/admin/loyalty/club-collaborations/${companyOrganizer}`,
  ADMIN_REQUEST_LOYALTY_CLUBS_BY_ID: (id: string) => `/admin/loyalty/club-collaborations/${id}`,

  ORGANIZER_LOYALTY_LISTINGS: `/organizer/loyalty/listings`,
  ORGANIZER_REQUEST_LOYALTY_CLUBS: `/organizer/loyalty/club-collaborations`,
  GET_ORGANIZER_REQUEST_LOYALTY_CLUBS: (companyOrganizer: string) => `/organizer/loyalty/club-collaborations/${companyOrganizer}`,
  ORGANIZER_REQUEST_LOYALTY_CLUBS_BY_ID: (id: string) => `/organizer/loyalty/club-collaborations/${id}`,

  // ADMIN_LOYALTY_REWARDS: `/admin/loyalty/rewards`,
  // ADMIN_LOYALTY_REWARDS_BY_ID: (id: string) => `/admin/loyalty/rewards/${id}`,

  ADMIN_POINT_CAL: `/admin/loyalty/points-calculator`,
  ADMIN_LOYALTY_REWARDS: (isGlobal: boolean) => (isGlobal ? '/admin/global-loyalty/reward' : '/admin/loyalty/rewards'),
  ADMIN_LOYALTY_REWARDS_BY_ID: (id: string, isGlobal: boolean) => (isGlobal ? `/admin/global-loyalty/reward/${id}` : `/admin/loyalty/rewards/${id}`),

  /** v2 list — paginated, sortable, and returns header stats in `meta`. */
  ADMIN_LOYALTY_REWARDS_V2: `/admin/loyalty/rewards/v2`,
  /** Distinct `sortingType` values, for the Type filter. */
  ADMIN_LOYALTY_REWARD_TYPES: `/admin/loyalty/rewards/types`,

  ORGANIZER_POINT_CAL: `/organizer/loyalty/points-calculator`,
  ORGANIZER_LOYALTY_REWARDS: `/organizer/loyalty/rewards`,
  ORGANIZER_LOYALTY_REWARDS_BY_ID: (id: string) => `/organizer/loyalty/rewards/${id}`,
  ORGANIZER_LOYALTY_REWARDS_V2: `/organizer/loyalty/rewards/v2`,
  ORGANIZER_LOYALTY_REWARD_TYPES: `/organizer/loyalty/rewards/types`,

  ADMIN_GLOBAL_REFERRALS_SETTING: `/admin/global-loyalty/referrals`,
  ADMIN_GLOBAL_REFERRALS_SETTING_RESET: `/admin/global-loyalty/referrals/reset`,
  ADMIN_GLOBAL_REFERRALS_SETTING_BY_ID: (id: string) => `/admin/global-loyalty/referrals/${id}`,

  ADMIN_LOCAL_REFERRALS_SETTING: `/admin/loyalty/referral`,
  ADMIN_LOCAL_REFERRALS_SETTING_RESET: `/admin/loyalty/referral/reset`,
  ADMIN_LOCAL_REFERRALS_SETTING_BY_ID: (id: string) => `/admin/loyalty/referral/${id}`,

  ORGANIZER_LOCAL_REFERRALS_SETTING: `/organizer/loyalty/referral`,
  ORGANIZER_LOCAL_REFERRALS_SETTING_RESET: `/organizer/loyalty/referral/reset`,
  ORGANIZER_LOCAL_REFERRALS_SETTING_BY_ID: (id: string) => `/organizer/loyalty/referral/${id}`,

  ORGANIZER_REFERRALS: `/organizer/loyalty/referral/user`,
  ADMIN_REFERRALS: (isGlobal: boolean) => (isGlobal ? '/admin/global-loyalty/referrals/user' : '/admin/loyalty/referral/user'),

  ADMIN_LOYALTY_REFERRALS_V2: `/admin/loyalty/referral/user`,
  ORGANIZER_LOYALTY_REFERRALS_V2: `/organizer/loyalty/referral/user`,

  ADMIN_REFERRALS_SETTING: (isGlobal: boolean) => (isGlobal ? '/admin/global-loyalty/referrals' : '/admin/loyalty/referrals'),

  ADMIN_GLOBAL_REFERRAL_ANALYTICS: '/admin/global-loyalty/referral-analytics',

  ADMIN_LOYALTY_REFERRAL_ANALYTICS: '/admin/loyalty/referral-analytics',
  ORGANIZER_LOYALTY_REFERRAL_ANALYTICS: '/organizer/loyalty/referral-analytics',

  ADMIN_LOYALTY_MEMBERS: `/admin/loyalty/club-members`,
  ADMIN_LOYALTY_MEMBERS_GIFT: `/admin/loyalty/club-members/gift-points`,
  ADMIN_LOYALTY_MEMBERS_ANALYTICS: `/admin/loyalty/club-members-analytics`,
  ADMIN_LOYALTY_MEMBERS_ANALYTICS_TRANSACTIONS: `/admin/loyalty/club-members-analytics/analytics-transsections`,
  ADMIN_LOYALTY_MEMBERS_ANALYTICS_SUMMARY: `/admin/loyalty/club-members-analytics/summary`,

  ORGANIZER_LOYALTY_MEMBERS: `/organizer/loyalty/club-members`,
  ORGANIZER_LOYALTY_MEMBERS_GIFT: `/organizer/loyalty/club-members/gift-points`,
  ORGANIZER_LOYALTY_MEMBERS_ANALYTICS: `/organizer/loyalty/club-members-analytics`,
  ORGANIZER_LOYALTY_MEMBERS_ANALYTICS_TRANSACTIONS: `/organizer/loyalty/club-members-analytics/analytics-transsections`,
  ORGANIZER_LOYALTY_MEMBERS_ANALYTICS_SUMMARY: `/organizer/loyalty/club-members-analytics/summary`,

  // ADMIN_LOYALTY_PROMOTION: `/admin/loyalty/promotions`,
  // ADMIN_LOYALTY_PROMOTION_BY_ID: (id: string) => `/admin/loyalty/promotions/${id}`,

  // ADMIN_LOYALTY_PROMOTION_BY_ID: (id: string, isGlobal: boolean) =>isGlobal ? `/admin/global-loyalty/promotions/${id}` : `/admin/loyalty/promotions/${id}`,

  ADMIN_LOYALTY_PROMOTION: (isGlobal: boolean) => (isGlobal ? '/admin/global-loyalty/promotions' : '/admin/loyalty/promotions'),
  ADMIN_LOYALTY_PROMOTION_BY_ID: (id: string, isGlobal: boolean, scope?: string) =>
    isGlobal
      ? `/admin/global-loyalty/promotions/${id}${scope ? `?scope=${scope}` : ''}`
      : `/admin/loyalty/promotions/${id}${scope ? `?scope=${scope}` : ''}`,

  ORGANIZER_LOYALTY_PROMOTION: `/organizer/loyalty/promotions`,
  ORGANIZER_LOYALTY_PROMOTION_BY_ID: (id: string, scope?: string) => `/organizer/loyalty/promotions/${id}?scope=${scope || ''}`,

  ADMIN_LOYALTY_PROMOTIONS_V2: `/admin/loyalty/promotions`,
  ADMIN_LOYALTY_PROMOTIONS_V2_BY_ID: (id: string) => `/admin/loyalty/promotions/${id}`,
  ORGANIZER_LOYALTY_PROMOTIONS_V2: `/organizer/loyalty/promotions`,
  ORGANIZER_LOYALTY_PROMOTIONS_V2_BY_ID: (id: string) => `/organizer/loyalty/promotions/${id}`,

  // ADMIN_LOYALTY_CHALLENGE: `/admin/loyalty/challenges`,
  // ADMIN_LOYALTY_CHALLENGE_BY_ID: (id: string) => `/admin/loyalty/challenges/${id}`,

  ADMIN_LOYALTY_CHALLENGE: (isGlobal: boolean) => (isGlobal ? '/admin/global-loyalty/challanges' : '/admin/loyalty/challenges'),
  ADMIN_LOYALTY_CHALLENGE_BY_ID: (id: string, isGlobal: boolean) =>
    isGlobal ? `/admin/global-loyalty/challanges/${id}` : `/admin/loyalty/challenges/${id}`,

  /** v2 list — paginated, sortable, and returns header stats in `meta`. */
  ADMIN_LOYALTY_CHALLENGES_V2: `/admin/loyalty/challenges/v2`,

  ORGANIZER_LOYALTY_CHALLENGE: `/organizer/loyalty/challenges`,
  ORGANIZER_LOYALTY_CHALLENGE_BY_ID: (id: string) => `/organizer/loyalty/challenges/${id}`,
  ORGANIZER_LOYALTY_CHALLENGES_V2: `/organizer/loyalty/challenges/v2`,

  /** Per-member streak records — paginated, sortable, header stats in `meta`. */
  ADMIN_LOYALTY_USERS_STREAKS: `/admin/loyalty/users-streaks`,
  /** The global rule set. GET reads it, PUT upserts it — there is no POST. */
  ADMIN_LOYALTY_STREAKS: `/admin/loyalty/streaks`,

  ORGANIZER_LOYALTY_USERS_STREAKS: `/organizer/loyalty/users-streaks`,
  ORGANIZER_LOYALTY_STREAKS: `/organizer/loyalty/streaks`,

  ORGANIZER_PRESET: `/organizer/menu/presets`,
  ADMIN_PRESET: `/admin/menu/presets`,
  ADMIN_PRESET_BY_ID: (id: string) => `/admin/menu/presets/${id}`,

  ADMIN_PRESET_MENU_BRAND: `/admin/preset-menu/brand`,
  ADMIN_PRESET_MENU_BRAND_BY_ID: (id: string) => `/admin/preset-menu/brand/${id}`,

  ADMIN_PRESET_MENU_SERVING: `/admin/preset-menu/serving`,
  ADMIN_PRESET_MENU_SERVING_BY_ID: (id: string) => `/admin/preset-menu/serving/${id}`,
  ADMIN_PRESET_MENU_SERVING_CODE: `/admin/preset-menu/serving/code`,

  ADMIN_PRESET_MENU_DIET_TAG: `/admin/preset-menu/diet-tag`,
  ADMIN_PRESET_MENU_DIET_TAG_BY_ID: (id: string) => `/admin/preset-menu/diet-tag/${id}`,
  ADMIN_PRESET_MENU_DIET_TAG_CODE: `/admin/preset-menu/diet-tag/code`,

  ADMIN_PRESET_MENU_ALLERGEN: `/admin/preset-menu/allergen`,
  ADMIN_PRESET_MENU_ALLERGEN_BY_ID: (id: string) => `/admin/preset-menu/allergen/${id}`,
  ADMIN_PRESET_MENU_ALLERGEN_CODE: `/admin/preset-menu/allergen/code`,

  ADMIN_PRESET_MENU_DAYPART: `/admin/preset-menu/daypart`,
  ADMIN_PRESET_MENU_DAYPART_BY_ID: (id: string) => `/admin/preset-menu/daypart/${id}`,
  ADMIN_PRESET_MENU_DAYPART_CODE: `/admin/preset-menu/daypart/code`,

  // Read-only mirrors of the preset-menu catalogs above. Organizers pick from these in the menu
  // item form; creating and editing them stays on the admin-only management screens.
  ORGANIZER_PRESET_MENU_BRAND: `/organizer/preset-menu/brand`,
  ORGANIZER_PRESET_MENU_SERVING: `/organizer/preset-menu/serving`,
  ORGANIZER_PRESET_MENU_DIET_TAG: `/organizer/preset-menu/diet-tag`,
  ORGANIZER_PRESET_MENU_ALLERGEN: `/organizer/preset-menu/allergen`,
  ORGANIZER_PRESET_MENU_DAYPART: `/organizer/preset-menu/daypart`,

  ADMIN_MENU_CATEGORIES: `/admin/menu/categories`,
  ADMIN_MENU_CATEGORIES_BY_ID: (id: string) => `/admin/menu/categories/${id}`,

  ADMIN_MENU_SUB_CATEGORIES: `/admin/menu/sub-categories`,
  ADMIN_MENU_SUB_CATEGORIES_BY_ID: (id: string) => `/admin/menu/sub-categories/${id}`,
  ADMIN_MENU_SUB_CATEGORIES_ORDER_BY_ID: (id: string) => `/admin/menu/sub-categories/order/${id}`,

  /**
   * Company-scoped subcategories assigned to a menu item (`subCategory`). Distinct from the
   * preset taxonomy above (`.../sub-categories`) despite the near-identical name — these are
   * filtered by `companyOrganizer` and carry a `title` + `organization` instead of a category.
   */
  ADMIN_MENU_ITEM_SUBCATEGORIES: `/admin/menu/menu-sub-categories`,
  ADMIN_MENU_ITEM_SUBCATEGORIES_BY_ID: (id: string) => `/admin/menu/menu-sub-categories/${id}`,
  ADMIN_MENU_ITEM_SUBCATEGORIES_ORDER_BY_ID: (id: string) => `/admin/menu/menu-sub-categories/order/${id}`,
  ORGANIZER_MENU_ITEM_SUBCATEGORIES: `/organizer/menu/menu-sub-categories`,
  ORGANIZER_MENU_ITEM_SUBCATEGORIES_BY_ID: (id: string) => `/organizer/menu/menu-sub-categories/${id}`,
  ORGANIZER_MENU_ITEM_SUBCATEGORIES_ORDER_BY_ID: (id: string) => `/organizer/menu/menu-sub-categories/order/${id}`,

  // Menu items belonging to one subcategory — read before a delete to decide whether the items
  // have to be moved elsewhere first. The bulk route reassigns them all in a single call.
  ADMIN_MENU_ITEM_SUBCATEGORY_ITEMS: `/admin/menu/menu-sub-categories/items`,
  ORGANIZER_MENU_ITEM_SUBCATEGORY_ITEMS: `/organizer/menu/menu-sub-categories/items`,
  ADMIN_MENU_ITEMS_BULK: `/admin/menu/items/bulk`,
  ORGANIZER_MENU_ITEMS_BULK: `/organizer/menu/items/bulk`,

  ADMIN_MENU_SUB_CATEGORY_TYPES: `/admin/menu/sub-categories/types`,
  ADMIN_MENU_SUB_CATEGORY_TYPES_BY_ID: (id: string) => `/admin/menu/sub-categories/types/${id}`,

  ORGANIZER_MENU_PRESET_TYPE: `/organizer/menu/preset-type`,
  ADMIN_MENU_PRESET_TYPE: `/admin/menu/preset-type`,
  ADMIN_MENU_PRESET_TYPE_BY_ID: (id: string) => `/admin/menu/preset-type/${id}`,
  ADMIN_MENU_PRESET_TYPE_CODE: `/admin/menu/preset-type/code`,

  ADMIN_MENU_DISCOUNTS: `/admin/menu/discounts`,
  ADMIN_MENU_DISCOUNTS_BY_ID: (id: string) => `/admin/menu/discounts/${id}`,
  ORGANIZER_MENU_DISCOUNTS: `/organizer/menu/discounts`,
  ORGANIZER_MENU_DISCOUNTS_BY_ID: (id: string) => `/organizer/menu/discounts/${id}`,

  ADMIN_MENU_COMBOS: `/admin/menu/combos`,
  ADMIN_MENU_COMBOS_BY_ID: (id: string) => `/admin/menu/combos/${id}`,
  ORGANIZER_MENU_COMBOS: `/organizer/menu/combos`,
  ORGANIZER_MENU_COMBOS_BY_ID: (id: string) => `/organizer/menu/combos/${id}`,

  ORGANIZER_MENU_CATEGORIES: `/organizer/menu/categories`,
  ORGANIZER_MENU_CATEGORIES_BY_ID: (id: string) => `/organizer/menu/categories/${id}`,

  ADMIN_THIRD_PARTY: `/admin/third-party`,
  ADMIN_THIRD_PARTY_BY_ID: (id: string) => `/admin/third-party/${id}`,

  ADMIN_RESERVATION: `/admin/reservations`,
  /** Paginated reservation list for the v2 board. Scoped by `?organizationsId=`. */
  ADMIN_RESERVATION_LIST_V2: `/admin/reservations/v2`,
  ADMIN_RESERVATION_BY_ID: (id: string) => `/admin/reservations/${id}`,
  ADMIN_UPDATE_RESERVATION_STATUS: (id: string, status: string) => `/admin/reservations/updateStatus/${id}/${status}`,
  ADMIN_USERS_RESERVATION: `/admin/reservations/users`,
  /** Creates a reservation on a guest's behalf. Note the singular `user` — the
   *  plural `.../users` route above is the read endpoint, not its collection. */
  ADMIN_CREATE_USER_RESERVATION: `/admin/reservations/user`,
  ADMIN_UPDATE_USER_RESERVATION_V2: (id: string) => `/admin/reservations/user/${id}`,
  ADMIN_UPDATE_USER_RESERVATION: (userId: string, id: string) => `/admin/reservations/${userId}/${id}`,

  ADMIN_RESERVATION_ANALYTICS: `admin/reservations-analytics`,
  ORGANIZER_RESERVATION_ANALYTICS: `/organizer/reservations-analytics`,

  ORGANIZER_RESERVATION: `/organizer/reservations`,
  ORGANIZER_RESERVATION_LIST_V2: `/organizer/reservations/v2`,
  ORGANIZER_RESERVATION_BY_ID: (id: string) => `/organizer/reservations/${id}`,
  ORGANIZER_UPDATE_RESERVATION_STATUS: (id: string, status: string) => `/organizer/reservations/updateStatus/${id}/${status}`,
  ORGANIZER_USERS_RESERVATION: `/organizer/reservations/users`,
  ORGANIZER_CREATE_USER_RESERVATION: `/organizer/reservations/user`,
  ORGANIZER_UPDATE_USER_RESERVATION_V2: (id: string) => `/organizer/reservations/user/${id}`,
  ORGANIZER_UPDATE_USER_RESERVATION: (userId: string, id: string) => `/organizer/reservations/${userId}/${id}`,

  ADMIN_LOYALTY_TRANSACTIONS: `/admin/transactions`,
  ORGANIZER_LOYALTY_TRANSACTIONS: `/organizer/transactions`,

  LOYALTY_TRANSACTIONS: (isAdmin: boolean) => (isAdmin ? '/admin/transactions' : '/organizer/transactions'),
  TRANSACTIONS_DOWNLOAD: (isAdmin: boolean) => (isAdmin ? '/admin/transactions/download' : '/organizer/transactions/download'),
  TRANSACTIONS: (isAdmin: boolean) => (isAdmin ? '/webhooks/orders-transactions' : '/webhooks/orders-transactions'),
  TRANSACTIONS_BY_ID: (isAdmin: boolean, id: string) => (isAdmin ? `/webhooks/orders-transactions/${id}` : `/webhooks/orders-transactions/${id}`),
  TRANSACTIONS_ANALYTICS: '/webhooks/orders-transactions/analytics',
  // Money transactions from the payment ledger: one row per captured payment (#10, #8)
  TRANSACTION_LEDGER: (isAdmin: boolean) => (isAdmin ? '/admin/transaction-ledger' : '/organizer/transaction-ledger'),
  TRANSACTION_LEDGER_EXPORT: (isAdmin: boolean) => (isAdmin ? '/admin/transaction-ledger/export' : '/organizer/transaction-ledger/export'),
  TRANSACTION_LEDGER_EXCLUDE: (entryId: string) => `/admin/payouts/ledger-entries/${entryId}/exclude`,
  // Refunds through Monri v1.9 (refund dialog on the transaction list).
  REFUNDS: (isAdmin: boolean) => (isAdmin ? '/admin/refunds' : '/organizer/refunds'),
  REFUND_CONTEXT: (isAdmin: boolean) => (isAdmin ? '/admin/refunds/context' : '/organizer/refunds/context'),
  REFUND_CHARGEBACK: '/admin/refunds/chargeback',
  REFUND_PREVIEW: (isAdmin: boolean) => (isAdmin ? '/admin/refunds/preview' : '/organizer/refunds/preview'),
  EVENT_CANCEL_PREVIEW: (isAdmin: boolean, id: string) => (isAdmin ? `/admin/events/${id}/cancel-preview` : `/organizer/events/${id}/cancel-preview`),
  EVENT_CANCEL: (isAdmin: boolean, id: string) => (isAdmin ? `/admin/events/${id}/cancel` : `/organizer/events/${id}/cancel`),
  RESERVATION_CANCEL_PREVIEW: (isAdmin: boolean, id: string) =>
    isAdmin ? `/admin/reservations/${id}/cancel-preview` : `/organizer/reservations/${id}/cancel-preview`,
  /** Module pages (#2): ordering | reservations | ticketing | subscriptions */
  MODULE_HISTORY: (isAdmin: boolean, module: string) => `/${isAdmin ? 'admin' : 'organizer'}/module-history/${module}`,
  MODULE_HISTORY_EXPORT: (isAdmin: boolean, module: string) => `/${isAdmin ? 'admin' : 'organizer'}/module-history/${module}/export`,
  MODULE_HISTORY_FACETS: (isAdmin: boolean, module: string) => `/${isAdmin ? 'admin' : 'organizer'}/module-history/${module}/facets`,

  ORGANIZER_ORGANIZATION_ANALYTICS: `/organizer/organizations-analytics/`,
  ADMIN_ORGANIZATION_ANALYTICS: `/admin/organizations-analytics/`,

  // ADMIN_LOYALTY_TRANSACTIONS: (isGlobal: boolean) => (isGlobal ? '/admin/global-loyalty/transactions' : '/admin/transactions'),

  ORGANIZER_PROMO_CODES: `/organizer/promo-codes`,
  ORGANIZER_PROMO_CODES_BY_ID: (id: string) => `/organizer/promo-codes/${id}`,

  ADMIN_PROMO_CODES: `/admin/promo-codes`,
  ADMIN_PROMO_CODES_BY_ID: (id: string) => `/admin/promo-codes/${id}`,

  ADMIN_MENU: `/admin/menu`,
  ADMIN_MENU_BY_ID: (id: string) => `/admin/menu/${id}`,
  ADMIN_MENU_DUPLICATE_BY_ID: (id: string) => `/admin/menu/duplicate/${id}`,
  ADMIN_MENU_BY_COMPANY_ORGANIZER: (id: string) => `/admin/menu/names/by-company-organizer/${id}`,

  ORGANIZER_MENU: `/organizer/menu`,
  ORGANIZER_MENU_BY_ID: (id: string) => `/organizer/menu/${id}`,
  ORGANIZER_MENU_DUPLICATE_BY_ID: (id: string) => `/organizer/menu/duplicate/${id}`,
  ORGANIZER_MENU_BY_COMPANY_ORGANIZER: (id: string) => `/organizer/menu/names/by-company-organizer/${id}`,

  ADMIN_MENU_ITEMS: `/admin/menu/items`,
  ADMIN_IMPORT_PRESET_MENU_ITEMS: `/admin/menu/items/import`,
  ADMIN_MENU_ITEMS_BY_ID: (id: string) => `/admin/menu/items/${id}`,
  ADMIN_MENU_ITEMS_BY_MENU_ID: (id: string) => `/admin/menu/items/menu/${id}`,
  ADMIN_MENU_ITEMS_MINIFY_DATA: `/admin/menu/items/bundles`,
  ORGANIZER_MENU_ITEMS_MINIFY_DATA: `/organizer/menu/items/bundles`,
  // ORGANIZER_MENU_ITEMS_MINIFY_DATA: `/organizer/menu/items/bundles`,

  // Everything that references a menu item (combos, discounts, sales, challenges, promotions,
  // rewards) — read before a delete so the user can see what the cascade will strip the item from.
  // The organizer path mirrors what the delete mutation uses, i.e. ORGANIZER_MENU_ITEMS + /:id.
  ADMIN_MENU_ITEM_DELETE_IMPACT: (id: string) => `/admin/menu/items/${id}/delete-impact`,
  ORGANIZER_MENU_ITEM_DELETE_IMPACT: (id: string) => `/organizer/menu-management/items/${id}/delete-impact`,

  ORGANIZER_MENU_ITEMS: `/organizer/menu-management/items`,
  ORGANIZER_IMPORT_PRESET_MENU_ITEMS: `/organizer/menu/items/import`,
  ORGANIZER_MENU_ITEMS_BY_ID: (id: string) => `/organizer/menu/items/${id}`,
  ORGANIZER_MENU_ITEMS_BY_MENU_ID: (id: string) => `/organizer/menu/items/menu/${id}`,

  TIERS: `/admin/tiers`,
  TIERS_BY_ID: (id: string) => `/admin/tiers/${id}`,

  POPULAR_EVENTS: `/admin/popular-events`,
  POPULAR_EVENTS_REORDER: `/admin/popular-events/reorder`,
  POPULAR_EVENTS_BY_ID: (id: string) => `/admin/popular-events/${id}`,

  TOP_PICKS: `/admin/top-picks`,
  TOP_PICKS_REORDER: `/admin/top-picks/reorder`,
  TOP_PICKS_BY_ID: (id: string) => `/admin/top-picks/${id}`,

  PROMO_SECTION: `/admin/top-promos`,
  PROMO_SECTION_REORDER: `/admin/top-promos/reorder`,
  PROMO_SECTION_BY_ID: (id: string) => `/admin/top-promos/${id}`,

  CUSTOM_CATEGORIES: `/admin/custom-categories`,
  CUSTOM_CATEGORIES_BY_ID: (id: string) => `/admin/custom-categories/${id}`,

  CUSTOM_CATEGORIES_REORDER: `/admin/custom-categories/reorder`,

  PINNED_CONTENT: `/admin/pinned-content`,
  PINNED_CONTENT_BY_ID: (id: string) => `/admin/pinned-content/${id}`,

  EVENTS_BASE_VENU_TYPE: (id: string) => `/admin/events/venue-type/${id}`,

  ORGANIZATIONS_BASE_VENU_TYPE: (id: string) => `/admin/organizations/venue-type/${id}`,

  QUICK_ACCESS: `/admin/categories`,
  QUICK_ACCESS_BY_ID: (id: string) => `/admin/categories/${id}`,
  QUICK_ACCESS_REORDER: `/admin/categories/reorder`,

  PINNED_CONTENT_REORDER: `/admin/pinned-content/reorder`,

  BANNER_CONTROL: `/admin/banners`,
  BANNER_CONTROL_BY_ID: (id: string) => `/admin/banners/${id}`,

  SUPPLIERS: `/admin/suppliers`,
  SUPPLIERS_BY_ID: (id: string) => `/admin/suppliers/${id}`,

  TICKETING: `/admin/ticketing`,
  TICKETING_BY_ID: (id: string) => `/admin/ticketing/${id}`,
  TICKETING_BY_ORGANIZATION: (id: string) => `/admin/ticketing/organization/${id}`,
  TICKETING_BY_EVENT: (id: string) => `/admin/events/${id}/ticketings`,

  ORGANIZER_TICKETING: `/organizer/ticketing`,
  ORGANIZER_TICKETING_BY_ID: (id: string) => `/organizer/ticketing/${id}`,
  ORGANIZER_TICKETING_BY_ORGANIZATION: (id: string) => `/organizer/ticketing/organization/${id}`,
  ORGANIZER_TICKETING_BY_EVENT: (id: string) => `/organizer/events/${id}/ticketings`,

  TAGS: `/admin/tags`,
  TAGS_BY_ID: (id: string) => `/admin/tags/${id}`,

  ADMIN_BADGE_CATEGORIES: `/admin/badge-categories`,
  ADMIN_BADGE_CATEGORIES_BY_ID: (id: string) => `/admin/badge-categories/${id}`,

  STATUS_BADGE: `/admin/status-badges`,
  STATUS_BADGE_REORDER: `/admin/status-badges/reorder`,
  STATUS_BADGE_BY_ID: (id: string) => `/admin/status-badges/${id}`,

  USER_ACCESS: `/admin/features`,
  USER_ACCESS_BY_ID: (id: string) => `/admin/features/${id}`,

  STREAKS: `/admin/loyalty/streaks`,
  STREAKS_BY_ID: (id: string) => `/admin/loyalty/streaks/${id}`,

  ORGNIZER_STREAKS: `/organizer/loyalty/streaks`,
  ORGNIZER_STREAKS_BY_ID: (id: string) => `/organizer/loyalty/streaks/${id}`,

  // USER_STREAKS: `/admin/loyalty/users-streaks`,
  ADMIN_USER_STREAKS: (isGlobal: boolean) => (isGlobal ? '/admin/global-loyalty/users-streaks' : '/admin/loyalty/users-streaks'),
  ORGANIZER_USER_STREAKS: `/organizer/loyalty/users-streaks`,

  ADMIN_USER_LIST: `/admin/users`,
  ADMIN_USER_LIST_BY_ID: (id: string) => `/admin/users/${id}`,
  ADMIN_PENDING_USER_LIST_BY_ID: (id: string) => `/admin/users/${id}`,
  ADMIN_USER_DETAILS: `/admin/users/details`,
  ADMIN_USER_COMPANY_STATUS: (userId: string, companyOrganizer: string) =>
    `/admin/users/company-status/${userId}/${companyOrganizer}`,

  ORGANIZER_USER_LIST: `/organizer/users`,
  ORGANIZER_USER_LIST_BY_ID: (id: string) => `/organizer/users/${id}`,
  ORGANIZER_PENDING_USER_LIST_BY_ID: (id: string) => `/organizer/users/${id}`,
  ORGANIZER_USER_DETAILS: `/organizer/users/details`,
  ORGANIZER_USER_COMPANY_STATUS: (userId: string, companyOrganizer: string) =>
    `/organizer/users/company-status/${userId}/${companyOrganizer}`,

  // ── FEED CONFIG ───────────────────────────────────
  QUICK_ACTION_CONFIG: `/admin/feed-config/quick-action`,
};

export default API_ROUTES;

// export const API_ROUTES = {
//   // ── Authentication (no /admin) ───────────────────────────────────────────
//   CHECK_EMAIL_EXISTS: `/auth/check-email-exists`,

//   // Authentication
//   REGISTER: `/auth/register`,
//   SOCIAL_AUTH: `/auth/social-auth`,
//   LOGIN: `/auth/login`,
//   RESEND_OTP: `/auth/link/send-password-reset`,
//   VERIFY_OTP: `/auth/verify-otp/email`,
//   RESET_PASSWORD: `/auth/link/reset-password`,
//   RESUME_ACCOUNT: `/auth/resume-account`,
//   TERMSANDCONDITION: `/settings/terms-conditions`,
//   TERMSANDCONDITION_BY_ID: (id: string) => `/settings/update/${id}`,

//   VENUES_TYPES: `/admin/venue-types`,
//   VENUES_TYPE_By_ID: (id: string) => `/admin/venue-types/${id}`,

//   SUPPLIERS_GLOABAL: `/suppliers/global`,
//   SUPPLIERS: `/admin/suppliers`,
//   SUPPLIERS_BY_ID: (id: string) => `/admin/suppliers/${id}`,

//   CATEGORIES: `/admin/categories`,
//   CATEGORIES_BY_ID: (id: string) => `/admin/categories/${id}`,

//   TAGS: `/admin/tags`,
//   TAGS_BY_ID: (id: string) => `/admin/tags/${id}`,

//   VENUES: `/venues`,
//   VENUES_BY_ID: (id: string) => `/venues/${id}`,

//   ADMIN_VENUES: `/admin/venues`,
//   ADMIN_VENUES_BY_ID: (id: string) => `/admin/venues/${id}`,

//   USER_ACCESS: `/admin/features`,
//   USER_ACCESS_BY_ID: (id: string) => `/admin/features/${id}`,

//   ORGANIZATION: `/organizations`,
//   ORGANIZATION_BY_ID: (id: string) => `/organizations/${id}`,

//   ADMIN_ORGANIZATION: `/admin/organizations`,
//   ADMIN_ORGANIZATION_BY_ID: (id: string) => `/admin/organizations/${id}`,

//   USER_LIST: `/users`,
//   CHANGE_PASSWORD: `/auth/change-password`,
//   USER_LIST_BY_ID: (id: string) => `/users/${id}`,
//   LOYALTY_LISTINGS: `/admin/loyalty/listings`,
//   PENDING_USER_LIST_BY_ID: (id: string) => `/users/${id}`,

//   ADMIN_USER_LIST: `/admin/users`,
//   ADMIN_USER_LIST_BY_ID: (id: string) => `/admin/users/${id}`,
//   ADMIN_PENDING_USER_LIST_BY_ID: (id: string) => `/admin/users/${id}`,

//   HIGHLIGHT_LIST: `/highlights`,
//   HIGHLIGHT_LIST_BY_ID: (id: string) => `/highlights/${id}`,

//   ADMIN_HIGHLIGHT_LIST: `/admin/highlights`,
//   ADMIN_HIGHLIGHT_LIST_BY_ID: (id: string) => `/admin/highlights/${id}`,

//   EVENTS: `/events`,
//   EVENTS_BY_ID: (id: string) => `/events/${id}`,

//   ADMIN_EVENTS: `/admin/events`,
//   ADMIN_EVENTS_BY_ID: (id: string) => `/admin/events/${id}`,

//   PRESET: `/menu/presets`,
//   PRESET_BY_ID: (id: string) => `/menu/presets/${id}`,

//   ADMIN_PRESET: `/admin/menu/presets`,
//   ADMIN_PRESET_BY_ID: (id: string) => `/admin/menu/presets/${id}`,

//   MENU_CATEGORIES: `/menu/categories`,
//   MENU_CATEGORIES_BY_ID: (id: string) => `/menu/categories/${id}`,

//   ADMIN_MENU_CATEGORIES: `/admin/menu/categories`,
//   ADMIN_MENU_CATEGORIES_BY_ID: (id: string) => `/admin/menu/categories/${id}`,

//   MENU: `/menu`,
//   MENU_BY_ID: (id: string) => `/menu/${id}`,
//   MENU_DUPLICATE_BY_ID: (id: string) => `/menu/duplicate/${id}`,

//   ADMIN_MENU: `/admin/menu`,
//   ADMIN_MENU_BY_ID: (id: string) => `/admin/menu/${id}`,
//   ADMIN_MENU_DUPLICATE_BY_ID: (id: string) => `/admin/menu/duplicate/${id}`,

//   MENU_ITEMS: `/menu/items`,
//   MENU_ITEMS_BY_ID: (id: string) => `/menu/items/${id}`,

//   ADMIN_MENU_ITEMS: `/admin/menu/items`,
//   ADMIN_MENU_ITEMS_BY_ID: (id: string) => `/admin/menu/items/${id}`,

//   LOYALTY_REWARDS: `/loyalty/rewards`,
//   LOYALTY_REWARDS_BY_ID: (id: string) => `/loyalty/rewards/${id}`,

//   ADMIN_LOYALTY_REWARDS: `/admin/loyalty/rewards`,
//   ADMIN_LOYALTY_REWARDS_BY_ID: (id: string) => `/admin/loyalty/rewards/${id}`,

//   LOYALTY_PROMOTION: `/loyalty/promotions`,
//   LOYALTY_PROMOTION_BY_ID: (id: string) => `/loyalty/promotions/${id}`,

//   ADMIN_LOYALTY_PROMOTION: `/admin/loyalty/promotions`,
//   ADMIN_LOYALTY_PROMOTION_BY_ID: (id: string) => `/admin/loyalty/promotions/${id}`,

//   LOYALTY_CHALLENGE: `/loyalty/challenges`,
//   LOYALTY_CHALLENGE_BY_ID: (id: string) => `/loyalty/challenges/${id}`,

//   ADMIN_LOYALTY_CHALLENGE: `/admin/loyalty/challenges`,
//   ADMIN_LOYALTY_CHALLENGE_BY_ID: (id: string) => `/admin/loyalty/challenges/${id}`,

//   TIERS: `/admin/tiers`,
//   TIERS_BY_ID: (id: string) => `/admin/tiers/${id}`,

//   PROMO_SECTION: `/admin/top-promos`,
//   PROMO_SECTION_REORDER: `/admin/top-promos/reorder`,
//   PROMO_SECTION_BY_ID: (id: string) => `/admin/top-promos/${id}`,

//   CUSTOM_CATEGORIES: `/admin/custom-categories`,
//   CUSTOM_CATEGORIES_BY_ID: (id: string) => `/admin/custom-categories/${id}`,

//   PINNED_CONTENT: `/admin/pinned-content`,
//   PINNED_CONTENT_BY_ID: (id: string) => `/admin/pinned-content/${id}`,

//   QUICK_ACCESS: `/admin/categories`,
//   QUICK_ACCESS_REORDER: `/admin/categories/reorder`,

//   BANNER_CONTROL: `/admin/banners`,
//   BANNER_CONTROL_BY_ID: (id: string) => `/admin/banners/${id}`,

//   TWO_FACTOR_AUTH_SETUP: `/users/twofa/setup`,
//   TWO_FACTOR_AUTH_CONFIRM: `/users/twofa/confirm`,
//   TWO_FACTOR_AUTH_DISABLE: `/users/twofa/disable`,
// };

// export default API_ROUTES;
