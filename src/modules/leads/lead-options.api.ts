import { baseApi } from '@/services/base-api';
import { notify } from '@/shared/utils/notify';
import type { AddedLeadOption, AddLeadOptionDto, LeadOptions } from './lead-options.types';

const KEPT_SECONDS = 3600;
const LISTS_FAILED = 'The lists of the lead fields could not be loaded. Trying again…';

const leadOptionsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    /** Every list the lead screens choose from, in one request. */
    getLeadOptions: build.query<LeadOptions, void>({
      query: () => '/leads/options',
      keepUnusedDataFor: KEPT_SECONDS,
      /** Says once that the lists are missing; the hook asks again until they come. */
      onQueryStarted: async (_none, api) => {
        const { data, error } = api.getCacheEntry();
        await api.queryFulfilled.catch(() => {
          if (!data && !error) notify.error(LISTS_FAILED);
        });
      },
    }),
    addLeadOption: build.mutation<AddedLeadOption, AddLeadOptionDto>({
      query: (body) => ({ url: '/leads/options', method: 'POST', body }),
      /** The new entry is in the list at once, before it is chosen. */
      onQueryStarted: async (_dto, { dispatch, queryFulfilled }) => {
        const saved = await queryFulfilled.catch(() => undefined);
        if (!saved) return;
        const { kind, code, label, parent_code: parent = null } = saved.data;
        dispatch(
          leadOptionsApi.util.updateQueryData('getLeadOptions', undefined, (lists) => {
            if (!lists[kind].some((option) => option.code === code)) {
              lists[kind].push({ code, label, parent_code: parent });
            }
          }),
        );
      },
    }),
  }),
});

export const { useGetLeadOptionsQuery, useAddLeadOptionMutation } = leadOptionsApi;
export const useLeadOptionsState = leadOptionsApi.endpoints.getLeadOptions.useQueryState;
