import { createApi } from '@reduxjs/toolkit/query/react';
import API_ROUTES from '../apiRoutes';
import { customFetchBaseQueryWithRoleRouting } from '../utils/customFetchBaseQueryWithRoleRouting';

const ADMIN_ACCESS_TOKEN = process.env.NEXT_PUBLIC_ADMIN_ACCESS_TOKEN;

// ============================================================
// User details lookup — `GET /{role}/users/details`
//
// Takes exactly one identifier: either `email`, or the `code` + `number`
// pair. Only the fields the reservation form reads are typed here; the
// record carries more than this.
// ============================================================

export interface GetUserDetailsArgs {
  email?: string;
  /** Dial code including the plus, e.g. "+92". Paired with `number`. */
  code?: string;
  /** National number without the dial code. */
  number?: string;
}

export interface ApiUserDetailsPhoneNumber {
  code?: string;
  number?: string;
}

export interface ApiUserDetailsBasicInfo {
  _id?: string;
  profileIcon?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: ApiUserDetailsPhoneNumber | null;
  /** Populated for organizer accounts only; `null` for ordinary guests. */
  companyDetails?: unknown | null;
}

export interface ApiUserDetailsAccountState {
  status?: string;
  userType?: string;
}

export interface ApiUserDetails {
  basicInfo?: ApiUserDetailsBasicInfo | null;
  accountState?: ApiUserDetailsAccountState | null;
}

export interface GetUserCompanyStatusArgs {
  userId: string;
  companyOrganizer: string;
}

export interface ApiUserCompanyStatus {
  membershipStatus?: string | null;
  loyaltyTier?: string | null;
  points?: number;
  reservationsMade?: number;
  reservationsUsed?: number;
  reservations?: { made: number; used: number; label: string };
  wallet?: unknown;
}

export const userListApi = createApi({
  reducerPath: 'userListApi',
  baseQuery: customFetchBaseQueryWithRoleRouting(),
  tagTypes: ['userList', 'companyList'],

  endpoints: (builder) => ({
    /* ─────────────────────────────────────────────
     * User List (admin & organizer)
     * ───────────────────────────────────────────── */
    getUserList: builder.query({
      query: ({ search, page, status, date, limit, userType, sortBy, sortOrder, organization, company }) => {
        const params: any = {
          keyword: search,
          status,
          page: page + 1,
          limit,
        };

        if (date) params.date = date;
        if (userType) params.userType = userType;
        if (sortBy) params.sortBy = sortBy;
        if (sortOrder) params.sortOrder = sortOrder;
        if (organization) params.organization = organization;
        if (company) params.company = company;

        return {
          url: '',
          method: 'GET',
          params,
          roleBasedRouting: {
            adminRoute: API_ROUTES.ADMIN_USER_LIST,
            organizerRoute: API_ROUTES.ORGANIZER_USER_LIST,
            adminOnlyParams: ['organization', 'company'],
          },
        };
      },
      transformResponse: (res) => ({
        data: res.data,
        meta: res.meta,
      }),
      providesTags: ['userList'],
    }),

    getUsersForCompanyFilter: builder.query({
      query: () => ({
        url: API_ROUTES.ADMIN_USER_LIST,
        method: 'GET',
        params: { page: 1, limit: 1000 },
      }),
      transformResponse: (res) => {
        const seen = new Set<string>();
        const companies: { value: string; label: string }[] = [];
        for (const user of res.data ?? []) {
          const id = user?.basicInfo?._id;
          const name = user?.basicInfo?.companyDetails?.name;
          if (id && name && !seen.has(id)) {
            seen.add(id);
            companies.push({ value: id, label: name });
          }
        }
        return companies;
      },
    }),

    getUserById: builder.query({
      query: ({ id }) => ({
        url: '',
        method: 'GET',
        roleBasedRouting: {
          adminRoute: API_ROUTES.ADMIN_USER_LIST_BY_ID(id),
          organizerRoute: API_ROUTES.ORGANIZER_USER_LIST_BY_ID(id),
        },
      }),
      transformResponse: (res) => res.data,
    }),

    awardLoyaltyPoints: builder.mutation({
      query: (body) => ({
        url: API_ROUTES.ADMIN_GLOBAL_LOYALTY_AWARD_POINTS,
        method: 'POST',
        body,
      }),
    }),

    /* ─────────────────────────────────────────────
     * User lookup by contact detail
     *
     * Resolves a single Pleis account from an email, or from a dial
     * code + national number pair. Used by the reservation form to link a
     * booking to an existing account and prefill the guest fields.
     *
     * A contact detail nobody is registered with is not an error case: the
     * backend answers 200 with an empty `data`, which is transformed to
     * `null` so callers can treat "no account" as an ordinary result.
     * ───────────────────────────────────────────── */
    getUserDetails: builder.query<ApiUserDetails | null, GetUserDetailsArgs>({
      query: ({ email, code, number }) => {
        const params: Record<string, string> = {};

        if (email) params.email = email;
        if (code) params.code = code;
        if (number) params.number = number;

        return {
          url: '',
          method: 'GET',
          params,
          roleBasedRouting: {
            adminRoute: API_ROUTES.ADMIN_USER_DETAILS,
            organizerRoute: API_ROUTES.ORGANIZER_USER_DETAILS,
          },
        };
      },
      transformResponse: (res: { data?: ApiUserDetails | null }): ApiUserDetails | null => res?.data ?? null,
    }),

    getUserCompanyStatus: builder.query<ApiUserCompanyStatus | null, GetUserCompanyStatusArgs>({
      query: ({ userId, companyOrganizer }) => ({
        url: '',
        method: 'GET',
        roleBasedRouting: {
          adminRoute: API_ROUTES.ADMIN_USER_COMPANY_STATUS(userId, companyOrganizer),
          organizerRoute: API_ROUTES.ORGANIZER_USER_COMPANY_STATUS(userId, companyOrganizer),
        },
      }),
      transformResponse: (res: { data?: ApiUserCompanyStatus | null }): ApiUserCompanyStatus | null =>
        res?.data ?? null,
    }),

    addUser: builder.mutation({
      query: (newUser) => ({
        url: '',
        method: 'POST',
        body: newUser,
        roleBasedRouting: {
          adminRoute: API_ROUTES.ADMIN_USER_LIST,
          organizerRoute: API_ROUTES.ORGANIZER_USER_LIST,
        },
      }),
      invalidatesTags: ['userList'],
    }),

    addUserSuperAdminAndGuest: builder.mutation({
      query: (newUser) => ({
        url: '',
        method: 'POST',
        body: newUser,
        headers: {
          'x-admin-access-token': ADMIN_ACCESS_TOKEN,
        },
        roleBasedRouting: {
          adminRoute: API_ROUTES.ADMIN_USER_LIST,
        },
      }),
      invalidatesTags: ['userList'],
    }),

    updateUserSuperAdminAndGuest: builder.mutation({
      query: (updateUser) => ({
        url: '',
        method: 'PUT',
        body: updateUser,
        headers: {
          'x-admin-access-token': ADMIN_ACCESS_TOKEN,
        },
        roleBasedRouting: {
          adminRoute: API_ROUTES.ADMIN_USER_LIST_BY_ID(updateUser.id),
        },
      }),
      invalidatesTags: ['userList'],
    }),

    updateUserForUserList: builder.mutation({
      query: (updateUser) => ({
        url: '',
        method: 'PUT',
        body: updateUser,
        roleBasedRouting: {
          adminRoute: API_ROUTES.ADMIN_PENDING_USER_LIST_BY_ID(updateUser.id),
          organizerRoute: API_ROUTES.ORGANIZER_PENDING_USER_LIST_BY_ID(updateUser.id),
        },
      }),
      invalidatesTags: ['userList'],
    }),

    updateUser: builder.mutation({
      query: ({ id, body }) => ({
        url: '',
        method: 'PUT',
        body,
        roleBasedRouting: {
          adminRoute: API_ROUTES.ADMIN_PENDING_USER_LIST_BY_ID(id),
          organizerRoute: API_ROUTES.ORGANIZER_PENDING_USER_LIST_BY_ID(id),
        },
      }),
      invalidatesTags: ['userList', 'companyList'],
    }),

    // OTHER ENDPOINTS RELATED TO USERS
    updateUserTerms: builder.mutation({
      query: ({ id, body }) => ({
        url: API_ROUTES.UPDATE_TERMS(id),
        method: 'PUT',
        body: body,
      }),
      invalidatesTags: ['userList', 'companyList'],
    }),

    getCompanyList: builder.query({
      query: ({  page, limit }) => ({
        url: API_ROUTES.LOYALTY_LISTINGS,
        method: 'GET',
        params: {
          page: page + 1,
          limit,
        },
      }),
      transformResponse: (res) => res.data,
      providesTags: ['companyList'],
    }),

    getLoyaltyClubsList: builder.query({
      query: ({ search, page, limit }) => {
        const params: any = {
          keyword: search,
          page: page + 1,
          limit,
        };
        return {
          url: API_ROUTES.LOYALTY_LISTINGS,
          method: 'GET',
          params,
        };
      },
      transformResponse: (res) => ({
        data: res.data,
        meta: res.meta,
      }),
    }),

    updatePendingUser: builder.mutation({
      query: ({ id, status }) => ({
        url: API_ROUTES.ADMIN_PENDING_USER_LIST_BY_ID(id),
        method: 'PUT',
        body: { status },
      }),
      invalidatesTags: ['userList'],
    }),

    updatePassword: builder.mutation({
      query: (body) => ({
        url: API_ROUTES.CHANGE_PASSWORD,
        method: 'POST',
        body: body,
      }),
    }),
  }),
});

export const {
  useGetUserListQuery,
  useGetUsersForCompanyFilterQuery,
  useGetUserByIdQuery,
  useGetUserDetailsQuery,
  useGetUserCompanyStatusQuery,
  useAwardLoyaltyPointsMutation,
  useAddUserMutation,
  useAddUserSuperAdminAndGuestMutation,
  useUpdateUserMutation,
  useUpdateUserTermsMutation,
  useGetCompanyListQuery,
  useGetLoyaltyClubsListQuery,
  useUpdateUserForUserListMutation,
  useUpdateUserSuperAdminAndGuestMutation,
  useUpdatePendingUserMutation,
  useUpdatePasswordMutation,
} = userListApi;

// import { createApi } from '@reduxjs/toolkit/query/react';
// import API_ROUTES from '../apiRoutes';
// import { customFetchBaseQuery } from '../customFetchBaseQuery';

// const ADMIN_ACCESS_TOKEN = process.env.NEXT_PUBLIC_ADMIN_ACCESS_TOKEN;

// export const userListApi = createApi({
//   reducerPath: 'userListApi',
//   baseQuery: customFetchBaseQuery(),
//   tagTypes: ['userList', 'companyList'],

//   endpoints: (builder) => ({
//     getUserList: builder.query({
//       query: ({ search, page, status, date, limit, userType }) => {
//         const params: any = {
//           keyword: search,
//           status,
//           page: page + 1,
//           limit,
//         };
//         if (date) params.date = date;
//         if (userType) params.userType = userType;
//         return {
//           url: API_ROUTES.ADMIN_USER_LIST,
//           method: 'GET',
//           params,
//         };
//       },
//       transformResponse: (res) => ({
//         data: res.data,
//         meta: res.meta,
//       }),
//       providesTags: ['userList'],
//     }),

//     getUserById: builder.query({
//       query: ({ id }) => ({
//         url: API_ROUTES.ADMIN_USER_LIST_BY_ID(id),
//         method: 'GET',
//       }),
//       transformResponse: (res) => res.data,
//     }),

//     addUser: builder.mutation({
//       query: (newUser) => ({
//         url: API_ROUTES.ADMIN_USER_LIST,
//         method: 'POST',
//         body: newUser,
//       }),
//       invalidatesTags: ['userList'],
//     }),

//     addUserSuperAdminAndGuest: builder.mutation({
//       query: (newUser) => ({
//         url: API_ROUTES.ADMIN_USER_LIST,
//         method: 'POST',
//         body: newUser,
//         headers: {
//           'x-admin-access-token': ADMIN_ACCESS_TOKEN,
//         },
//       }),
//       invalidatesTags: ['userList'],
//     }),

//     updateUserSuperAdminAndGuest: builder.mutation({
//       query: (updateUser) => ({
//         url: API_ROUTES.ADMIN_USER_LIST_BY_ID(updateUser.id),
//         method: 'PUT',
//         body: updateUser,
//         headers: {
//           'x-admin-access-token': ADMIN_ACCESS_TOKEN,
//         },
//       }),
//       invalidatesTags: ['userList'],
//     }),

//     updateUserForUserList: builder.mutation({
//       query: (updateUser) => ({
//         url: API_ROUTES.ADMIN_PENDING_USER_LIST_BY_ID(updateUser.id),
//         method: 'PUT',
//         body: updateUser,
//       }),
//       invalidatesTags: ['userList'],
//     }),

//     updateUser: builder.mutation({
//       query: ({ id, body }) => ({
//         url: API_ROUTES.ADMIN_PENDING_USER_LIST_BY_ID(id),
//         method: 'PUT',
//         body: body,
//       }),
//       invalidatesTags: ['userList', 'companyList'],
//     }),

//     // OTHER ENDPOINTS RELATED TO USERS
//     updateUserTerms: builder.mutation({
//       query: ({ id, body }) => ({
//         url: API_ROUTES.UPDATE_TERMS(id),
//         method: 'PUT',
//         body: body,
//       }),
//       invalidatesTags: ['userList', 'companyList'],
//     }),

//     getCompanyList: builder.query({
//       query: () => ({
//         url: API_ROUTES.LOYALTY_LISTINGS,
//         method: 'GET',
//       }),
//       transformResponse: (res) => res.data,
//       providesTags: ['companyList'],
//     }),

//     getLoyaltyClubsList: builder.query({
//       query: ({ search, page, limit }) => {
//         const params: any = {
//           keyword: search,
//           page: page + 1,
//           limit,
//         };
//         return {
//           url: API_ROUTES.LOYALTY_LISTINGS,
//           method: 'GET',
//           params,
//         };
//       },
//       transformResponse: (res) => res.data,
//     }),

//     updatePendingUser: builder.mutation({
//       query: ({ id, status }) => ({
//         url: API_ROUTES.ADMIN_PENDING_USER_LIST_BY_ID(id),
//         method: 'PUT',
//         body: { status },
//       }),
//       invalidatesTags: ['userList'],
//     }),

//     updatePassword: builder.mutation({
//       query: (body) => ({
//         url: API_ROUTES.CHANGE_PASSWORD,
//         method: 'POST',
//         body: body,
//       }),
//     }),
//   }),
// });

// export const {
//   useGetUserListQuery,
//   useGetUserByIdQuery,
//   useAddUserMutation,
//   useAddUserSuperAdminAndGuestMutation,
//   useUpdateUserMutation,
//   useUpdateUserTermsMutation,
//   useGetCompanyListQuery,
//   useGetLoyaltyClubsListQuery,
//   useUpdateUserForUserListMutation,
//   useUpdateUserSuperAdminAndGuestMutation,
//   useUpdatePendingUserMutation,
//   useUpdatePasswordMutation,
// } = userListApi;
