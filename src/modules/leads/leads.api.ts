import { BY_LOCATION, baseApi } from '@/services/base-api';
import { toUtc, withTimes } from './lead-times.utils';
import type {
  CreateLeadDto,
  CreatedLead,
  LeadChangeResult,
  LeadDetail,
  LeadList,
  LeadListArgs,
  LeadStats,
  LeadStatusItem,
  UpdateLeadArgs,
} from './leads.types';

const STATUSES_KEPT_SECONDS = 3600;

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
    /** A fixed list, so it is loaded once and kept. */
    getLeadStatuses: build.query<LeadStatusItem[], void>({
      query: () => '/leads/statuses',
      keepUnusedDataFor: STATUSES_KEPT_SECONDS,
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
      query: ({ id, body }) => ({
        url: leadUrl(id),
        method: 'PATCH',
        body: withTimes(body, toUtc),
      }),
      invalidatesTags: (result, _error, { id }) =>
        result ? [{ type: 'Lead', id }, 'LeadList'] : [],
    }),
  }),
});

export const {
  useGetLeadsQuery,
  useGetLeadStatsQuery,
  useGetLeadStatusesQuery,
  useGetLeadQuery,
  useCreateLeadMutation,
  useUpdateLeadMutation,
} = leadsApi;
