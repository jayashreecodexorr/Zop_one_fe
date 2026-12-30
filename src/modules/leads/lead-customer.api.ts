import { baseApi } from '@/services/base-api';
import type { UpdateCustomerArgs } from './lead-contact.types';

const leadCustomerApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    /** The contact details show on every lead of the customer. */
    updateCustomer: build.mutation<unknown, UpdateCustomerArgs>({
      query: ({ id, body }) => ({
        url: `/customers/${encodeURIComponent(id)}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (result) => (result ? ['Lead', 'LeadList'] : []),
    }),
  }),
});

export const { useUpdateCustomerMutation } = leadCustomerApi;
