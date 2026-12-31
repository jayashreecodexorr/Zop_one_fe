import { BY_LOCATION, baseApi } from '@/services/base-api';
import { listParamsOf } from './lead-filters.utils';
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
  PossibleMatch,
  PossibleMatchArgs,
  UpdateLeadArgs,
} from './leads.types';

const STATUSES_KEPT_SECONDS = 3600;

const leadUrl = (id: string): string => `/leads/${encodeURIComponent(id)}`;

const leadsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getLeads: build.query<LeadList, LeadListArgs>({
      extraOptions: BY_LOCATION,
      query: (args) => ({ url: '/leads', params: listParamsOf(args) }),
      providesTags: ['LeadList'],
    }),
    getLeadStats: build.query<LeadStats, void>({
      extraOptions: BY_LOCATION,
      query: () => '/leads/stats',
      providesTags: ['LeadList'],
    }),
    /** The newest lead with this phone or email; null when there is none. */
    getPossibleMatch: build.query<PossibleMatch | null, PossibleMatchArgs>({
      query: (params) => ({ url: '/leads/possible-match', params }),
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
      invalidatesTags: (result) => (result ? ['LeadList', 'CustomValue'] : []),
    }),
    /** Every change of a lead: edit, status, next action, appointment, visit, sold, documents. */
    updateLead: build.mutation<LeadChangeResult, UpdateLeadArgs>({
      query: ({ id, body }) => ({
        url: leadUrl(id),
        method: 'PATCH',
        body: withTimes(body, toUtc),
      }),
      invalidatesTags: (result, _error, { id, body }) =>
        result
          ? [
              { type: 'Lead', id },
              'LeadList',
              ...(body.custom_values ? ['CustomValue' as const] : []),
            ]
          : [],
    }),
  }),
});

export const {
  useGetLeadsQuery,
  useGetLeadStatsQuery,
  useGetLeadStatusesQuery,
  useGetLeadQuery,
  useGetPossibleMatchQuery,
  useCreateLeadMutation,
  useUpdateLeadMutation,
} = leadsApi;
