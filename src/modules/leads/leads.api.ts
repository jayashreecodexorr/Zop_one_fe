import { BY_LOCATION, baseApi } from '@/services/base-api';
import type {
  CreateLeadDto,
  CreatedLead,
  LeadChangeResult,
  LeadDetail,
  LeadList,
  LeadListArgs,
  LeadStats,
  UpdateLeadArgs,
} from './leads.types';

const leadUrl = (id: string): string => `/leads/${encodeURIComponent(id)}`;

const leadsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getLeads: build.query<LeadList, LeadListArgs>({
      extraOptions: BY_LOCATION,
      query: (params) => ({ url: '/leads', params }),
      providesTags: ['LeadList'],
    }),
    getLeadStats: build.query<LeadStats, void>({
      extraOptions: BY_LOCATION,
      query: () => '/leads/stats',
      providesTags: ['LeadList'],
    }),
    getLead: build.query<LeadDetail, string>({
      query: (id) => leadUrl(id),
      providesTags: (_result, _error, id) => [{ type: 'Lead', id }],
    }),
    createLead: build.mutation<CreatedLead, CreateLeadDto>({
      query: (body) => ({ url: '/leads', method: 'POST', body }),
      invalidatesTags: (result) => (result ? ['LeadList'] : []),
    }),
    /** Every change of a lead: edit, status, next action, appointment, visit, sold, documents. */
    updateLead: build.mutation<LeadChangeResult, UpdateLeadArgs>({
      query: ({ id, body }) => ({ url: leadUrl(id), method: 'PATCH', body }),
      invalidatesTags: (result, _error, { id }) =>
        result ? [{ type: 'Lead', id }, 'LeadList'] : [],
    }),
  }),
});

export const {
  useGetLeadsQuery,
  useGetLeadStatsQuery,
  useGetLeadQuery,
  useCreateLeadMutation,
  useUpdateLeadMutation,
} = leadsApi;
