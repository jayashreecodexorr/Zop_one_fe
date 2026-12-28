import type { SerializedError } from '@reduxjs/toolkit';
import { baseApi } from '@/services/base-api';
import type { ApiRequestError } from '@/shared/types/api.types';
import { CRM_HOMES, PANELS } from '@/shared/constants/navigation.constants';
import { ROUTES } from '@/shared/constants/routes.constants';
import type { PanelKey } from '@/shared/types/common.types';
import type {
  AcceptInviteDto,
  ChangePasswordDto,
  CodeSent,
  CurrentUser,
  ForgotPasswordDto,
  ForgotPasswordResult,
  InviteCodeDto,
  InviteInfo,
  LoginDto,
  LoginResult,
  PermissionNeed,
  ResetPasswordDto,
  VerifyInviteCodeDto,
  VerifyResetCodeDto,
  ViewSessionDto,
} from './auth.types';

const UNAUTHORIZED_STATUS = 401;

export const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation<LoginResult, LoginDto>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
    }),
    logout: build.mutation<null, void>({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
    }),
    getInvite: build.query<InviteInfo, string>({
      query: (token) => `/auth/invites/${encodeURIComponent(token)}`,
    }),
    sendInviteCode: build.mutation<CodeSent, InviteCodeDto>({
      query: (body) => ({ url: '/auth/invites/send-code', method: 'POST', body }),
    }),
    verifyInviteCode: build.mutation<null, VerifyInviteCodeDto>({
      query: (body) => ({ url: '/auth/invites/verify-code', method: 'POST', body }),
    }),
    acceptInvite: build.mutation<LoginResult, AcceptInviteDto>({
      query: (body) => ({ url: '/auth/accept-invite', method: 'POST', body }),
    }),
    forgotPassword: build.mutation<ForgotPasswordResult, ForgotPasswordDto>({
      query: (body) => ({ url: '/auth/forgot-password', method: 'POST', body }),
    }),
    verifyResetCode: build.mutation<null, VerifyResetCodeDto>({
      query: (body) => ({ url: '/auth/verify-reset-code', method: 'POST', body }),
    }),
    resetPassword: build.mutation<null, ResetPasswordDto>({
      query: (body) => ({ url: '/auth/reset-password', method: 'POST', body }),
    }),
    changePassword: build.mutation<null, ChangePasswordDto>({
      query: (body) => ({ url: '/auth/change-password', method: 'POST', body }),
    }),
    startViewSession: build.mutation<LoginResult, ViewSessionDto>({
      query: (body) => ({ url: '/admin/view-sessions', method: 'POST', body }),
    }),
    endViewSession: build.mutation<LoginResult, void>({
      query: () => ({ url: '/admin/view-sessions/current', method: 'DELETE' }),
    }),
    getMe: build.query<CurrentUser, void>({
      query: () => '/auth/me',
    }),
  }),
});

export const {
  useLoginMutation,
  useLogoutMutation,
  useGetInviteQuery,
  useSendInviteCodeMutation,
  useVerifyInviteCodeMutation,
  useAcceptInviteMutation,
  useForgotPasswordMutation,
  useVerifyResetCodeMutation,
  useResetPasswordMutation,
  useChangePasswordMutation,
  useStartViewSessionMutation,
  useEndViewSessionMutation,
  useGetMeQuery,
  useLazyGetMeQuery,
} = authApi;

export const isUnauthorized = (error: ApiRequestError | SerializedError | undefined): boolean =>
  error !== undefined && 'status' in error && error.status === UNAUTHORIZED_STATUS;

/** Users without a tenant work in the Master Panel, all others in the CRM. */
export const panelOf = (user: CurrentUser): PanelKey => (user.tenant ? 'crm' : 'master');

/** True when the user has the permission, or one of the list. Nothing required is always true. */
export const hasPermission = (user: CurrentUser, required?: PermissionNeed): boolean => {
  if (!required) return true;
  const needed = typeof required === 'string' ? [required] : required;
  return needed.some((permission) => user.permissions.includes(permission));
};

/** The first page of a user after the login: the first main screen the role may open. */
export const homeOf = (user: CurrentUser): string =>
  panelOf(user) === 'master'
    ? PANELS.master.home
    : (CRM_HOMES.find(({ permission }) => hasPermission(user, permission))?.href ?? ROUTES.LEADS);
