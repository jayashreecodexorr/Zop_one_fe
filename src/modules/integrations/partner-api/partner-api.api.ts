import { baseApi } from '@/services/base-api';
import type {
  ApiKey,
  ApiRequestDetail,
  CreateApiKeyDto,
  CreatedApiKey,
  PartnerStats,
  RequestLogArgs,
  RequestLogList,
  PartnerApiDetail,
  PartnerApiDto,
} from './partner-api.types';

const BASE = '/integrations/partner-api';
/** New keys are made here, outside BASE. */
const GENERATE_KEY = '/integrations/generate-key';
/** A change of the keys or the switch also changes the provider list. */
const KEY_TAGS = ['ApiKey', 'Integration'] as const;

const partnerApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getPartnerApi: build.query<PartnerApiDetail, void>({
      query: () => BASE,
      providesTags: ['Integration'],
    }),
    /** Off answers 403 to every request of ZOP; the keys stay. */
    setPartnerApi: build.mutation<PartnerApiDetail, PartnerApiDto>({
      query: (body) => ({ url: BASE, method: 'PATCH', body }),
      invalidatesTags: (result) => (result ? [...KEY_TAGS] : []),
    }),
    getApiKeys: build.query<ApiKey[], void>({
      query: () => `${BASE}/keys`,
      providesTags: ['ApiKey'],
    }),
    createApiKey: build.mutation<CreatedApiKey, CreateApiKeyDto>({
      query: (body) => ({ url: GENERATE_KEY, method: 'POST', body }),
      invalidatesTags: (result) => (result ? [...KEY_TAGS] : []),
    }),
    /** A new key with the same settings; the old one works 24 more hours. */
    rotateApiKey: build.mutation<CreatedApiKey, string>({
      query: (id) => ({ url: `${BASE}/keys/${id}/rotate`, method: 'POST' }),
      invalidatesTags: (result) => (result ? [...KEY_TAGS] : []),
    }),
    revokeApiKey: build.mutation<ApiKey, string>({
      query: (id) => ({ url: `${BASE}/keys/${id}/revoke`, method: 'POST' }),
      invalidatesTags: (result) => (result ? [...KEY_TAGS] : []),
    }),
    getPartnerStats: build.query<PartnerStats, void>({
      query: () => `${BASE}/stats`,
      providesTags: ['ApiKey'],
    }),
    getApiRequests: build.query<RequestLogList, RequestLogArgs>({
      query: (params) => ({ url: `${BASE}/requests`, params }),
      providesTags: ['ApiKey'],
    }),
    getApiRequest: build.query<ApiRequestDetail, string>({
      query: (id) => `${BASE}/requests/${id}`,
    }),
  }),
});

export const {
  useGetPartnerApiQuery,
  useSetPartnerApiMutation,
  useGetApiKeysQuery,
  useCreateApiKeyMutation,
  useRotateApiKeyMutation,
  useRevokeApiKeyMutation,
  useGetPartnerStatsQuery,
  useGetApiRequestsQuery,
  useGetApiRequestQuery,
} = partnerApi;
