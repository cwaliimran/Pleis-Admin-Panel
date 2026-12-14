'use client';

import { BILLKO_KEY_PROFILE_HREF, isBillkoKeyMissing } from '@/utils/billko';
import { RootState } from '@/store/store';
import { TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { useSelector } from 'react-redux';

/**
 * Warning shown to organizers who have not configured a Billko API key yet.
 *
 * Mounted once at the top of the organizer layout's content, so it follows the
 * user across every page. It sits in the page flow (not a floating toast) so it
 * stacks with the other page notices, e.g. "Reservations is not in your plan",
 * instead of covering them. Disappears as soon as the saved key lands in Redux.
 */
const BillkoKeyWarning = () => {
  const { user } = useSelector((state: RootState) => state.userSlice);

  if (!isBillkoKeyMissing(user)) return null;

  return (
    <div
      role="alert"
      className="mx-4 mt-4 flex flex-col gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 md:flex-row md:items-center dark:border-amber-500/40 dark:bg-[#2b2417]"
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">Billko API key missing</p>
          <p className="mt-0.5 text-sm text-amber-800 dark:text-amber-300/90">
            Add your Billko API key in Business Details to finish setting up your account.
          </p>
        </div>
      </div>

      <Link
        href={BILLKO_KEY_PROFILE_HREF}
        className="shrink-0 self-start rounded-lg bg-amber-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-amber-700 md:self-auto"
      >
        Add key
      </Link>
    </div>
  );
};

export default BillkoKeyWarning;
