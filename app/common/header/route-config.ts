/**
 * Configuration for routes that require company/organization selection
 */

export interface RouteRequirement {
  requiresCompany: boolean;
  requiresOrganization: boolean;
}

/**
 * Routes that require company selection
 */
const COMPANY_REQUIRED_ROUTES = [
  '/super-admin/loyalty',
  '/super-admin/rewards',
  '/super-admin/challenges',
  '/super-admin/promotions',
  '/super-admin/members',
  '/super-admin/settings',
  '/super-admin/referrals',
  '/super-admin/transactions',
  '/super-admin/transactions-history',
  '/super-admin/menu-list',
  '/super-admin/menuItems',
  '/super-admin/menu-subcategories',
  '/super-admin/combos',
  '/super-admin/ticketing',
  '/super-admin/bundles',
  '/super-admin/reservation',
  '/super-admin/res-transactions',
  '/super-admin/calendar',
  '/super-admin/streaks',
  '/super-admin/updates',
  '/super-admin/giveaways',
  '/super-admin/reviews',
  '/super-admin/promo-code',
  '/super-admin/discounts',
  '/super-admin/app-ordering/order-management',
  '/super-admin/app-ordering/order-settings',
  '/super-admin/app-ordering/menu-management',
  '/super-admin/app-ordering/order-transactions',
] as const;

/**
 * Routes that require both company AND organization selection
 */
const ORGANIZATION_REQUIRED_ROUTES = [
  '/super-admin/ticketing',
  '/super-admin/reservation',
  '/super-admin/calendar',
  '/super-admin/giveaways',
  '/super-admin/bundles',
  '/super-admin/app-ordering/order-management',
  '/super-admin/app-ordering/menu-management',
  '/super-admin/app-ordering/order-settings',
] as const;

/**
 * Transaction history pages (All transactions and the module pages): a super
 * admin picks a company and optionally one of its organizations; an organizer
 * optionally narrows to some organizations. No organization selected means
 * every organization in scope.
 */
const TRANSACTION_HISTORY_PAGES = [
  'transactions-history-v2',
  'ticketing-history-v2',
  'reservation-history-v2',
  'ordering-history-v2',
  'loyalty-history-v2',
] as const;

const OPTIONAL_ORGANIZATION_ROUTES = TRANSACTION_HISTORY_PAGES.map((page) => `/super-admin/${page}`);

export class RouteConfig {
  /**
   * Check if a route requires company selection
   */
  static requiresCompany(pathname: string): boolean {
    return this.allowsAllOrganizations(pathname) || COMPANY_REQUIRED_ROUTES.some((route) => pathname.startsWith(route));
  }

  /**
   * Check if a route requires organization selection
   */
  static requiresOrganization(pathname: string): boolean {
    // '/super-admin/ticketing' would otherwise also match '/super-admin/ticketing-history-v2'.
    if (this.allowsAllOrganizations(pathname)) return false;
    return ORGANIZATION_REQUIRED_ROUTES.some((route) => pathname.startsWith(route));
  }

  /**
   * Check if a route offers an organization selection that may stay empty
   */
  static allowsAllOrganizations(pathname: string): boolean {
    return OPTIONAL_ORGANIZATION_ROUTES.some((route) => pathname.startsWith(route));
  }

  /**
   * Check if a route is a transaction history page (super admin or organizer)
   */
  static isTransactionHistory(pathname: string): boolean {
    return TRANSACTION_HISTORY_PAGES.some((page) => pathname.startsWith(`/super-admin/${page}`) || pathname.startsWith(`/organizer/${page}`));
  }

  /**
   * Check if a route shows the organization dropdown
   */
  static showsOrganization(pathname: string): boolean {
    return this.requiresOrganization(pathname) || this.allowsAllOrganizations(pathname);
  }

  /**
   * Get requirements for a specific route
   */
  static getRouteRequirements(pathname: string): RouteRequirement {
    return {
      requiresCompany: this.requiresCompany(pathname),
      requiresOrganization: this.requiresOrganization(pathname),
    };
  }

  /**
   * Check if dropdowns should be shown for this route
   */
  static shouldShowDropdowns(pathname: string, userType?: string): boolean {
    return this.requiresCompany(pathname) && userType === 'admin';
  }
}
