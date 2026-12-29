import { baseApi } from '@/services/base-api';
import type { EmailResult } from '@/shared/types/api.types';
import type {
  CreatePlatformUserDto,
  PlatformUser,
  PlatformUserList,
  PlatformUserListArgs,
  PlatformUserStatusArgs,
} from './platform-users.types';

const platformUsersApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getPlatformUsers: build.query<PlatformUserList, PlatformUserListArgs>({
      query: (params) => ({ url: '/admin/users', params }),
      providesTags: ['PlatformUser'],
    }),
    createPlatformUser: build.mutation<PlatformUser, CreatePlatformUserDto>({
      query: (body) => ({ url: '/admin/users', method: 'POST', body }),
      invalidatesTags: (result) => (result ? ['PlatformUser'] : []),
    }),
    setPlatformUserStatus: build.mutation<PlatformUser, PlatformUserStatusArgs>({
      query: ({ id, body }) => ({
        url: `/admin/users/${encodeURIComponent(id)}/status`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (result) => (result ? ['PlatformUser'] : []),
    }),
    resendPlatformInvite: build.mutation<EmailResult, string>({
      query: (id) => ({
        url: `/admin/users/${encodeURIComponent(id)}/resend-invite`,
        method: 'POST',
      }),
    }),
  }),
});

export const {
  useGetPlatformUsersQuery,
  useCreatePlatformUserMutation,
  useSetPlatformUserStatusMutation,
  useResendPlatformInviteMutation,
} = platformUsersApi;
