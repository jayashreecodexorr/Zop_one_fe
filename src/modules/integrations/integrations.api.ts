import { baseApi } from '@/services/base-api';
import type {
  ConnectArgs,
  ConnectOption,
  ConnectUrl,
  Integration,
  IntegrationKey,
  SignInKey,
  UpdateIntegrationArgs,
} from './integrations.types';

const PARTNER_TAGS = ['Integration', 'Vehicle'] as const;

const integrationsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getIntegrations: build.query<Integration[], void>({
      query: () => '/integrations',
      providesTags: ['Integration'],
    }),
    /** Turns a connected provider on or off; data comes in only while it is on. */
    updateIntegration: build.mutation<Integration, UpdateIntegrationArgs>({
      query: ({ key, is_enabled: isEnabled }) => ({
        url: `/integrations/${key}`,
        method: 'PATCH',
        body: { is_enabled: isEnabled },
      }),
      invalidatesTags: (result) => (result ? [...PARTNER_TAGS] : []),
    }),
    /** The provider's sign-in page; it sends the user back to /integrations/<provider>?connect=choose. */
    getConnectUrl: build.query<ConnectUrl, SignInKey>({
      query: (key) => `/integrations/${key}/connect-url`,
    }),
    /** What the signed-in account can connect: pages, numbers or the Gmail address. */
    getConnectOptions: build.query<ConnectOption[], SignInKey>({
      query: (key) => `/integrations/${key}/options`,
    }),
    /** Connected providers turn on at once. */
    connectIntegration: build.mutation<Integration, ConnectArgs>({
      query: ({ key, ...body }) => ({ url: `/integrations/${key}/connect`, method: 'POST', body }),
      invalidatesTags: (result) => (result ? ['Integration'] : []),
    }),
    disconnectIntegration: build.mutation<Integration, IntegrationKey>({
      query: (key) => ({ url: `/integrations/${key}/disconnect`, method: 'POST' }),
      invalidatesTags: (result) => (result ? ['Integration'] : []),
    }),
  }),
});

export const {
  useGetIntegrationsQuery,
  useUpdateIntegrationMutation,
  useLazyGetConnectUrlQuery,
  useGetConnectOptionsQuery,
  useConnectIntegrationMutation,
  useDisconnectIntegrationMutation,
} = integrationsApi;
