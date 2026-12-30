import { baseApi } from '@/services/base-api';
import type { UpdateItemArgs } from './lead-profile.types';

const leadItemsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    /** Status, due date and reason of one document that was asked for. */
    updateRequestedItem: build.mutation<unknown, UpdateItemArgs>({
      query: ({ id, body }) => ({
        url: `/requested-items/${encodeURIComponent(id)}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (result, _error, { lead_id: id }) => (result ? [{ type: 'Lead', id }] : []),
    }),
  }),
});

export const { useUpdateRequestedItemMutation } = leadItemsApi;
