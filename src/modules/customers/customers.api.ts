import { baseApi } from '@/services/base-api';
import type {
  AddPreferenceArgs,
  ContactPreference,
  CustomerDetail,
  CustomerList,
  CustomerListArgs,
} from './customers.types';

const preferencesUrl = (id: string): string =>
  `/customers/${encodeURIComponent(id)}/contact-preferences`;

const customersApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getCustomers: build.query<CustomerList, CustomerListArgs>({
      query: (params) => ({ url: '/customers', params }),
      // A new lead can add a customer
      providesTags: ['LeadList'],
    }),
    getCustomer: build.query<CustomerDetail, string>({
      query: (id) => `/customers/${encodeURIComponent(id)}`,
      providesTags: ['LeadList'],
    }),
    getContactPreferences: build.query<ContactPreference[], string>({
      query: preferencesUrl,
      providesTags: (_result, _error, id) => [{ type: 'ContactPreference', id }],
    }),
    addContactPreference: build.mutation<ContactPreference[], AddPreferenceArgs>({
      query: ({ customer_id: id, body }) => ({ url: preferencesUrl(id), method: 'POST', body }),
      invalidatesTags: (result, _error, { customer_id: id }) =>
        result ? [{ type: 'ContactPreference', id }] : [],
    }),
  }),
});

export const {
  useGetCustomersQuery,
  useGetCustomerQuery,
  useGetContactPreferencesQuery,
  useAddContactPreferenceMutation,
} = customersApi;
