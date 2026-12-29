import { baseApi } from '@/services/base-api';
import type { EmailResult } from '@/shared/types/api.types';
import type {
  TenantLogo,
  City,
  CreatedTenant,
  CreateTenantDto,
  TenantArgs,
  TenantDetail,
  TenantList,
  TenantListArgs,
  TenantStats,
  TenantStatusDto,
  UpdateTenantDto,
} from './tenants.types';

const tenantUrl = (id: string): string => `/admin/tenants/${encodeURIComponent(id)}`;

/** Lists and details reload after a saved change; a saved location may add a city. */
const LIST_TAGS = [{ type: 'Tenant', id: 'LIST' }] as const;
const TENANT_TAGS = ['Tenant'] as const;
const SAVED_TAGS = ['Tenant', 'City'] as const;

const tenantsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getTenants: build.query<TenantList, TenantListArgs>({
      query: (params) => ({ url: '/admin/tenants', params }),
      providesTags: LIST_TAGS,
    }),
    getTenantStats: build.query<TenantStats, void>({
      query: () => '/admin/tenants/stats',
      providesTags: LIST_TAGS,
    }),
    getTenant: build.query<TenantDetail, string>({
      query: (id) => tenantUrl(id),
      providesTags: (_result, _error, id) => [{ type: 'Tenant', id }],
    }),
    createTenant: build.mutation<CreatedTenant, CreateTenantDto>({
      query: (body) => ({ url: '/admin/tenants', method: 'POST', body }),
      invalidatesTags: (result) => (result ? SAVED_TAGS : []),
    }),
    updateTenant: build.mutation<TenantDetail, TenantArgs<UpdateTenantDto>>({
      query: ({ id, body }) => ({ url: tenantUrl(id), method: 'PATCH', body }),
      invalidatesTags: (result) => (result ? SAVED_TAGS : []),
    }),
    /** Answers null for a delete. */
    setTenantStatus: build.mutation<TenantDetail | null, TenantArgs<TenantStatusDto>>({
      query: ({ id, body }) => ({
        url: `${tenantUrl(id)}/status`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_result, error, { body }) => {
        if (error) return [];
        // The details of a deleted dealership would only answer 404
        return body.action === 'delete' ? LIST_TAGS : TENANT_TAGS;
      },
    }),
    uploadTenantLogo: build.mutation<TenantLogo, File>({
      query: (file) => {
        const body = new FormData();
        body.append('file', file);
        return { url: '/admin/tenants/logo', method: 'POST', body };
      },
    }),
    resendInvite: build.mutation<EmailResult, string>({
      query: (id) => ({ url: `${tenantUrl(id)}/resend-invite`, method: 'POST' }),
    }),
    getCities: build.query<City[], void>({
      query: () => '/cities',
      providesTags: ['City'],
    }),
  }),
});

export const {
  useGetTenantsQuery,
  useGetTenantStatsQuery,
  useGetTenantQuery,
  useCreateTenantMutation,
  useUpdateTenantMutation,
  useSetTenantStatusMutation,
  useResendInviteMutation,
  useUploadTenantLogoMutation,
  useGetCitiesQuery,
} = tenantsApi;
