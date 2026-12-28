import type { LoginResult } from '@/modules/auth';
import { baseApi } from '@/services/base-api';
import type { AccountList, LinkAccountDto, SwitchAccountDto, Workspace } from './workspace.types';

const workspaceApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getWorkspace: build.query<Workspace, void>({
      query: () => '/auth/workspace',
    }),
    getAccounts: build.query<AccountList, void>({
      query: () => '/auth/accounts',
    }),
    linkAccount: build.mutation<LoginResult, LinkAccountDto>({
      query: (body) => ({ url: '/auth/accounts/link', method: 'POST', body }),
    }),
    switchAccount: build.mutation<LoginResult, SwitchAccountDto>({
      query: (body) => ({ url: '/auth/accounts/switch', method: 'POST', body }),
    }),
  }),
});

export const {
  useGetWorkspaceQuery,
  useGetAccountsQuery,
  useLinkAccountMutation,
  useSwitchAccountMutation,
} = workspaceApi;
