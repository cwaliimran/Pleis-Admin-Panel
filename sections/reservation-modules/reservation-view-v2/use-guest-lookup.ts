'use client';

import { useDebounce } from '@/hooks/useDebounce';
import type { ApiUserCompanyStatus, ApiUserDetails } from '@/store/Reducer/user-list';
import { useGetUserCompanyStatusQuery, useGetUserDetailsQuery } from '@/store/Reducer/user-list';
import { useMemo } from 'react';
import { GuestProfile } from './types';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const LOOKUP_DELAY_MS = 700;

export interface GuestMatch {
  email: string;
  userId?: string;
  firstName: string;
  lastName: string;
  phoneCode: string;
  phoneNumber: string;
  profile: GuestProfile;
}

interface UseGuestLookupArgs {
  email: string;
  enabled: boolean;
  /** Company whose loyalty wallet / reservation counts to show on the guest profile. */
  companyOrganizer?: string;
}

interface UseGuestLookupReturn {
  isLooking: boolean;
  match: GuestMatch | null;
}

const toGuestMatch = (
  email: string,
  details: ApiUserDetails,
  companyStatus?: ApiUserCompanyStatus | null
): GuestMatch | null => {
  const basicInfo = details.basicInfo;
  if (!basicInfo) return null;

  const firstName = basicInfo.firstName ?? '';
  const lastName = basicInfo.lastName ?? '';
  const phoneCode = basicInfo.phoneNumber?.code ?? '';
  const phoneNumber = basicInfo.phoneNumber?.number ?? '';
  const fullName = `${firstName} ${lastName}`.trim();

  return {
    email,
    userId: basicInfo._id,
    firstName,
    lastName,
    phoneCode,
    phoneNumber,
    profile: {
      fullName: fullName || '—',
      email: basicInfo.email ?? email,
      phoneNumber: phoneCode && phoneNumber ? `${phoneCode} ${phoneNumber}` : phoneNumber,
      accountStatus: details.accountState?.status,
      loyaltyTier: companyStatus?.loyaltyTier ?? undefined,
      reservationsMade: companyStatus?.reservationsMade,
      reservationsUsed: companyStatus?.reservationsUsed,
    },
  };
};

export const useGuestLookup = ({ email, enabled, companyOrganizer }: UseGuestLookupArgs): UseGuestLookupReturn => {
  const typedEmail = email.trim().toLowerCase();
  const debouncedEmail = useDebounce(typedEmail, LOOKUP_DELAY_MS);

  const skip = !enabled || !EMAIL_PATTERN.test(debouncedEmail);

  const { data, isFetching } = useGetUserDetailsQuery({ email: debouncedEmail }, { skip });

  const userId = data?.basicInfo?._id;
  const skipCompany =
    skip || !userId || !companyOrganizer || isFetching || !data;

  const { data: companyStatus, isFetching: isFetchingCompany } = useGetUserCompanyStatusQuery(
    { userId: userId as string, companyOrganizer: companyOrganizer as string },
    { skip: skipCompany }
  );

  const match = useMemo(() => {
    if (skip || isFetching || !data) return null;
    if (companyOrganizer && userId && isFetchingCompany) return null;
    return toGuestMatch(debouncedEmail, data, companyOrganizer ? companyStatus : null);
  }, [skip, isFetching, data, debouncedEmail, companyOrganizer, userId, isFetchingCompany, companyStatus]);

  const isPendingDebounce = enabled && typedEmail !== debouncedEmail && EMAIL_PATTERN.test(typedEmail);

  return {
    isLooking: isPendingDebounce || (!skip && isFetching) || (!skipCompany && isFetchingCompany),
    match,
  };
};
