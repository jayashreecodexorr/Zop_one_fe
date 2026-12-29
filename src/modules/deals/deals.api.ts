import { BY_LOCATION, baseApi } from '@/services/base-api';
import type { Deal, DealList, DealStatus } from './deals.types';

const dealsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getDeals: build.query<DealList, DealStatus>({
      extraOptions: BY_LOCATION,
      query: (status) => ({ url: '/deals', params: { status } }),
      providesTags: ['Deal'],
    }),
    /** The deposit is paid: a finance deal goes to In Finance, a cash deal to Vehicle Prep. */
    collectDeposit: build.mutation<Deal, string>({
      query: (id) => ({ url: `/deals/${encodeURIComponent(id)}/deposit`, method: 'POST' }),
      invalidatesTags: (result) => (result ? ['Deal', 'Home'] : []),
    }),
    markDelivered: build.mutation<Deal, string>({
      query: (id) => ({ url: `/deals/${encodeURIComponent(id)}/deliver`, method: 'POST' }),
      invalidatesTags: (result) => (result ? ['Deal', 'Home'] : []),
    }),
    /** Reads the deals of the DMS now instead of waiting for the next sync. */
    syncDeals: build.mutation<null, void>({
      query: () => ({ url: '/deals/sync', method: 'POST' }),
      invalidatesTags: ['Deal'],
    }),
  }),
});

export const {
  useGetDealsQuery,
  useCollectDepositMutation,
  useMarkDeliveredMutation,
  useSyncDealsMutation,
} = dealsApi;
